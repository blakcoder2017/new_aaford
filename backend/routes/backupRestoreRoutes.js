const express = require('express');
const backupRestoreController = require('../controllers/backupRestoreController');
const { protect, restrictToRoles } = require('../middleware/authMiddleware')

const router = express.Router();


// Route to trigger a database backup
router.post('/backup', protect, restrictToRoles('admin'), backupRestoreController.backupDatabase);

// Route to trigger a database restore
router.post('/restore',protect, restrictToRoles('admin'), backupRestoreController.restoreDatabase);

// Route to list available backup files
router.get('/list', protect, restrictToRoles('admin'), backupRestoreController.listBackups);

// Route to download backup files (admin only)
router.get('/download/:fileName', protect, restrictToRoles('admin'), backupRestoreController.downloadBackup);

module.exports = router;