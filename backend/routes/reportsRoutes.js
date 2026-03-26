const express = require('express');
const { protect, restrictToRoles } = require('../middleware/authMiddleware');
const reportController = require('../controllers/reportController');

const router = express.Router();

// This single POST route handles the generation of all custom reports.
// The 'reportType' in the request body determines which report is generated.
router.post(
    '/', // The endpoint is now the root of the reports path
    protect,
    restrictToRoles('admin', 'manager','user'),
    reportController.generateReport
);

module.exports = router;
