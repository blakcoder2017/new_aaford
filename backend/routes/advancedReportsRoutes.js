const express = require('express');
const { protect, restrictToRoles } = require('../middleware/authMiddleware');
const advancedReportsController = require('../controllers/advancedReportsController');

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get filter options (available to all authenticated users)
router.get('/filter-options', advancedReportsController.getFilterOptions);

// CI Members routes
router.get('/ci/:ci_id/members', 
  restrictToRoles('admin', 'manager', 'entry', 'user'), 
  advancedReportsController.getCIMembers
);

// Household Members routes  
router.get('/household/:household_id/members', 
  restrictToRoles('admin', 'manager', 'entry', 'user'), 
  advancedReportsController.getHouseholdMembers
);

// Value Chain Members routes
router.get('/vc/:vc/members', 
  restrictToRoles('admin', 'manager', 'entry', 'user'), 
  advancedReportsController.getVCMembers
);

// Geographic Statistics routes
router.get('/statistics/beneficiaries', 
  restrictToRoles('admin', 'manager', 'entry', 'user'), 
  advancedReportsController.getBeneficiariesStats
);

// CI Report Generation with comparison capabilities
router.post('/ci-report', 
  restrictToRoles('admin', 'manager', 'entry'), 
  advancedReportsController.generateCIReport
);

module.exports = router; 