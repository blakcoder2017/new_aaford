const express = require('express');
const { protect, restrictToRoles } = require('../middleware/authMiddleware');
const customReportController = require('../controllers/customReportController');

const router = express.Router();

// All routes require authentication and admin/manager role
router.use(protect);
router.use(restrictToRoles('admin', 'manager'));

// Get database schema information (tables and columns)
router.get('/schema', customReportController.getDatabaseSchema);

// Execute SQL query
router.post('/execute', customReportController.executeSQLQuery);

// Export query results
router.post('/export', customReportController.exportQueryResults);

// Get query execution plan
router.post('/explain', customReportController.getQueryPlan);

module.exports = router; 