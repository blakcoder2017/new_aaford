const sequelize = require('./config/connection');

// Database cleanup script - Deletes all records except Users table
const cleanupDatabase = async () => {
    console.log('🚀 Starting database cleanup...');
    console.log('⚠️  This will delete ALL records except Users table');
    console.log('📋 Tables to be cleaned:');
    
    // List of tables to clean (excluding Users)
    const tablesToClean = [
        'Beneficiaries',
        'Households', 
        'CommunityInstitutions',
        'TrainingSessions',
        'Attendance',
        'OtherParticipants',
        'Locations',
        'Distributions'
    ];
    
    console.log('Tables to be cleaned:');
    tablesToClean.forEach(table => console.log(`  - ${table}`));
    console.log('\nTables to be preserved:');
    console.log('  - Users');
    console.log('  - SystemSettings (if exists)');
    
    // Start transaction
    const transaction = await sequelize.transaction();
    
    try {
        console.log('\n🔄 Starting cleanup process...');
        
        // Disable foreign key checks temporarily
        await sequelize.query('SET FOREIGN_KEY_CHECKS = 0', { transaction });
        
        let totalDeleted = 0;
        
        for (const tableName of tablesToClean) {
            try {
                // Check if table exists
                const tableExists = await sequelize.query(
                    `SELECT COUNT(*) as count FROM information_schema.tables 
                     WHERE table_schema = DATABASE() AND table_name = ?`,
                    { 
                        replacements: [tableName],
                        type: sequelize.QueryTypes.SELECT,
                        transaction 
                    }
                );
                
                if (tableExists[0].count > 0) {
                    // Get record count before deletion
                    const countResult = await sequelize.query(
                        `SELECT COUNT(*) as count FROM \`${tableName}\``,
                        { type: sequelize.QueryTypes.SELECT, transaction }
                    );
                    const recordCount = countResult[0].count;
                    
                    if (recordCount > 0) {
                        // Delete all records from table
                        await sequelize.query(`DELETE FROM \`${tableName}\``, { transaction });
                        
                        // Reset auto-increment counter
                        await sequelize.query(`ALTER TABLE \`${tableName}\` AUTO_INCREMENT = 1`, { transaction });
                        
                        console.log(`✅ ${tableName}: Deleted ${recordCount} records`);
                        totalDeleted += recordCount;
                    } else {
                        console.log(`ℹ️  ${tableName}: No records to delete`);
                    }
                } else {
                    console.log(`⚠️  ${tableName}: Table does not exist`);
                }
            } catch (error) {
                console.error(`❌ Error cleaning ${tableName}:`, error.message);
            }
        }
        
        // Re-enable foreign key checks
        await sequelize.query('SET FOREIGN_KEY_CHECKS = 1', { transaction });
        
        // Commit transaction
        await transaction.commit();
        
        console.log('\n🎉 Database cleanup completed successfully!');
        console.log(`📊 Total records deleted: ${totalDeleted}`);
        console.log('✅ Users table preserved');
        console.log('✅ Auto-increment counters reset');
        console.log('✅ Foreign key constraints restored');
        
    } catch (error) {
        // Rollback transaction on error
        await transaction.rollback();
        console.error('❌ Database cleanup failed:', error.message);
        throw error;
    }
};

// Run the cleanup if this script is executed directly
if (require.main === module) {
    cleanupDatabase()
        .then(() => {
            console.log('\n✅ Cleanup script completed successfully');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n❌ Cleanup script failed:', error.message);
            process.exit(1);
        });
}

module.exports = { cleanupDatabase }; 