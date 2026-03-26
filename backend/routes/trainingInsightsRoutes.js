const express = require('express');
const { protect, restrictToRoles } = require('../middleware/authMiddleware');
const trainingInsightsController = require('../controllers/trainingInsightsController');
const router = express.Router();

// Debugging: Log authController before use
console.log('DEBUG (trainingInsightsRoutes): Attempting to import authController...');
const authController = require('../controllers/authController'); // Ensure path is correct, assuming you need protection
console.log('DEBUG (trainingInsightsRoutes): authController imported:', typeof authController === 'object' && authController !== null ? Object.keys(authController) : authController);
console.log('DEBUG (trainingInsightsRoutes): authController.protect type:', typeof authController.protect);
// Get participation breakdown by Sex
router.get('/by-sex', protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getParticipationBySex);

// Get participation breakdown by Age Group
router.get('/by-age-group',protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getParticipationByAgeGroup);

// Get participation breakdown by Location (Region, District, Community)
router.get('/by-location',protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getParticipationByLocation);

// Get participation breakdown by Farming Scale Type
router.get('/by-farming-scale', protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getParticipationByFarmingScaleType);

// Get favorite (most attended) modules and topics
router.get('/favorite-modules-topics',protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getFavoriteModuleTopic);

// Get number of participants per training session
router.get('/participants-per-session',protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getParticipantsPerSession);

// Get average age of participants per training topic
router.get('/average-age-per-topic', protect,restrictToRoles('admin', 'manager', 'entry', 'user'),trainingInsightsController.getAverageAgePerTopic);

router.get('/:id/participants',protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getTrainingDetails);


// NEW: Get Total Unique Beneficiaries Trained
router.get('/total-unique-beneficiaries-trained',protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getTotalUniqueBeneficiariesTrained);

// NEW: Get Average Attendance Per Session
router.get('/average-attendance-per-session',protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getAverageAttendancePerSession);
router.get('/total-training-sessions', protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getTotalTrainings);

//get quarterly training insights
router.get('/quarterly-insights', protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getQuarterlyTrainingInsights);

// //get training by region
router.get('/by-region', protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getTrainingByRegion);

router.get('/average-age-of-participants', protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getAverageAgeOfParticipants);


router.get('/get-all-training', protect,restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getFilteredTrainingSessions);   

router.get('/breakdown', protect, restrictToRoles('admin', 'manager', 'entry', 'user'), trainingInsightsController.getBeneficiaryProgramBreakdown)

module.exports = router;

