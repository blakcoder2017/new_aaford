const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const catchAsync = require('../utils/catchAsync');
const util = require('util');

dotenv.config({ path: './config.env' });

const DB_USER = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_NAME = process.env.DB_NAME;
const DB_HOST = process.env.DB_HOST || 'localhost';
const BACKUP_DIR = path.join(__dirname, '..', 'database_backups');
const BASE_URL = process.env.BASE_URL || `http://localhost:${process.env.PORT || 9000}`;

// Promisify exec for better async handling
const execAsync = util.promisify(exec);

// Ensure backup directory exists
if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    console.log(`Created backup directory at: ${BACKUP_DIR}`);
}

// Helper function to format file size
const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Helper function to validate backup file
const validateBackupFile = (filePath) => {
    if (!fs.existsSync(filePath)) {
        throw new Error('Backup file not found');
    }
    
    const stats = fs.statSync(filePath);
    if (stats.size === 0) {
        throw new Error('Backup file is empty');
    }
    
    // Check if file is readable
    try {
        fs.accessSync(filePath, fs.constants.R_OK);
    } catch (error) {
        throw new Error('Backup file is not readable');
    }
    
    return stats;
};

// Helper function to test database connection
const testDatabaseConnection = async () => {
    try {
        const command = `mysql -h ${DB_HOST} -u ${DB_USER} ${DB_PASSWORD ? `-p${DB_PASSWORD}` : ''} -e "SELECT 1" ${DB_NAME}`;
        await execAsync(command);
        return true;
    } catch (error) {
        throw new Error(`Database connection failed: ${error.message}`);
    }
};

exports.backupDatabase = catchAsync(async (req, res, next) => {
    // Test database connection first
    try {
        await testDatabaseConnection();
    } catch (error) {
        return res.status(500).json({
            status: 'fail',
            message: 'Cannot connect to database',
            error: error.message,
        });
    }

    const timestamp = new Date().toISOString().replace(/:/g, '-').replace(/\./g, '_');
    const backupFileName = `${DB_NAME}_${timestamp}.sql`;
    const backupFilePath = path.join(BACKUP_DIR, backupFileName);

    try {
        // Create backup command with better options
        const command = `mysqldump -h ${DB_HOST} -u ${DB_USER} ${DB_PASSWORD ? `-p${DB_PASSWORD}` : ''} --single-transaction --routines --triggers ${DB_NAME}`;
        
        console.log(`Starting backup: ${backupFileName}`);
        
        // Execute backup with timeout
        const { stdout, stderr } = await execAsync(command, { 
            timeout: 300000, // 5 minutes timeout
            maxBuffer: 1024 * 1024 * 100 // 100MB buffer
        });
        
        // Write output to file
        fs.writeFileSync(backupFilePath, stdout);
        
        // Validate the created backup file
        const stats = validateBackupFile(backupFilePath);
        
        console.log(`Backup successful: ${backupFileName} (${formatFileSize(stats.size)})`);
        
        res.status(200).json({
            status: 'success',
            message: `Database '${DB_NAME}' backed up successfully.`,
            data: {
                backupFileName,
                backupUrl: `${BASE_URL}/backups/${backupFileName}`,
                fileSize: formatFileSize(stats.size),
                createdAt: new Date().toISOString(),
                databaseName: DB_NAME
            }
        });
    } catch (error) {
        console.error(`Backup Error: ${error.message}`);
        
        // Clean up incomplete backup file
        if (fs.existsSync(backupFilePath)) {
            try {
                fs.unlinkSync(backupFilePath);
            } catch (cleanupError) {
                console.error(`Failed to cleanup incomplete backup: ${cleanupError.message}`);
            }
        }
        
        return res.status(500).json({
            status: 'fail',
            message: 'Database backup failed',
            error: error.message,
            details: error.stderr || error.stdout || 'Unknown error occurred'
        });
    }
});

// Download backup file securely
exports.downloadBackup = catchAsync(async (req, res, next) => {
    const { fileName } = req.params;
    
    // Validate filename to prevent directory traversal attacks
    if (!fileName || fileName.includes('..') || fileName.includes('/') || fileName.includes('\\')) {
        return res.status(400).json({
            status: 'fail',
            message: 'Invalid filename provided.',
        });
    }
    
    // Ensure filename ends with .sql
    if (!fileName.endsWith('.sql')) {
        return res.status(400).json({
            status: 'fail',
            message: 'Only SQL backup files can be downloaded.',
        });
    }
    
    const backupFilePath = path.join(BACKUP_DIR, fileName);
    
    try {
        // Validate backup file exists and is readable
        const stats = validateBackupFile(backupFilePath);
        
        console.log(`Admin ${req.user?.email || 'unknown'} downloading backup: ${fileName}`);
        
        // Set appropriate headers for file download
        res.setHeader('Content-Type', 'application/sql');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
        res.setHeader('Content-Length', stats.size);
        res.setHeader('Cache-Control', 'no-cache');
        
        // Stream the file to the response
        const fileStream = fs.createReadStream(backupFilePath);
        fileStream.pipe(res);
        
        fileStream.on('error', (error) => {
            console.error(`Error streaming backup file ${fileName}:`, error);
            if (!res.headersSent) {
                return res.status(500).json({
                    status: 'fail',
                    message: 'Error downloading backup file.',
                });
            }
        });
        
    } catch (error) {
        console.error(`Download Error for file ${fileName}:`, error.message);
        return res.status(404).json({
            status: 'fail',
            message: error.message || 'Backup file not found.',
        });
    }
});

exports.restoreDatabase = catchAsync(async (req, res, next) => {
    const { backupFileName } = req.body;

    if (!backupFileName) {
        return res.status(400).json({
            status: 'fail',
            message: 'Backup file name is required for restoration.',
        });
    }

    const backupFilePath = path.join(BACKUP_DIR, backupFileName);

    try {
        // Validate backup file
        const stats = validateBackupFile(backupFilePath);
        
        // Test database connection
        await testDatabaseConnection();
        
        console.log(`Starting restore from: ${backupFileName} (${formatFileSize(stats.size)})`);
        
        // Create restore command
        const command = `mysql -h ${DB_HOST} -u ${DB_USER} ${DB_PASSWORD ? `-p${DB_PASSWORD}` : ''} ${DB_NAME}`;
        
        // Execute restore with file input and timeout
        const { stderr } = await execAsync(`${command} < ${backupFilePath}`, {
            timeout: 600000, // 10 minutes timeout for restore
            maxBuffer: 1024 * 1024 * 100 // 100MB buffer
        });
        
        if (stderr && stderr.trim()) {
            console.warn(`Restore completed with warnings: ${stderr}`);
        }
        
        console.log(`Restore successful from: ${backupFileName}`);
        
        res.status(200).json({
            status: 'success',
            message: `Database '${DB_NAME}' restored successfully.`,
            data: {
                backupFileName,
                restoredAt: new Date().toISOString(),
                databaseName: DB_NAME,
                fileSize: formatFileSize(stats.size),
                warnings: stderr && stderr.trim() ? stderr : null
            }
        });
    } catch (error) {
        console.error(`Restore Error: ${error.message}`);
        
        return res.status(500).json({
            status: 'fail',
            message: 'Database restoration failed',
            error: error.message,
            details: error.stderr || error.stdout || 'Unknown error occurred'
        });
    }
});

exports.listBackups = catchAsync(async (req, res, next) => {
    try {
        const files = await fs.promises.readdir(BACKUP_DIR);
        const sqlFiles = files.filter(file => file.endsWith('.sql')).sort().reverse();
        
        const backupDetails = await Promise.all(sqlFiles.map(async (fileName) => {
            const filePath = path.join(BACKUP_DIR, fileName);
            try {
                const stats = await fs.promises.stat(filePath);
                return {
                    fileName,
                    url: `${BASE_URL}/backups/${fileName}`,
                    fileSize: formatFileSize(stats.size),
                    fileSizeBytes: stats.size,
                    createdAt: stats.birthtime.toISOString(),
                    modifiedAt: stats.mtime.toISOString(),
                    isValid: stats.size > 0
                };
            } catch (error) {
                return {
                    fileName,
                    url: `${BASE_URL}/backups/${fileName}`,
                    fileSize: 'Unknown',
                    fileSizeBytes: 0,
                    createdAt: null,
                    modifiedAt: null,
                    isValid: false,
                    error: error.message
                };
            }
        }));

        // Calculate total backup size
        const totalSize = backupDetails.reduce((sum, backup) => sum + backup.fileSizeBytes, 0);
        
        res.status(200).json({
            status: 'success',
            results: backupDetails.length,
            data: {
                backupFiles: backupDetails,
                backupDirectory: BACKUP_DIR,
                totalSize: formatFileSize(totalSize),
                totalSizeBytes: totalSize,
                validBackups: backupDetails.filter(b => b.isValid).length,
                lastUpdated: new Date().toISOString()
            },
        });
    } catch (error) {
        console.error(`Read Error: ${error.message}`);
        return res.status(500).json({
            status: 'fail',
            message: 'Failed to list backup files.',
            error: error.message,
        });
    }
});
