const express = require('express');
const { protect, restrictToRoles } = require('../middleware/authMiddleware');
const {
  getAllLocations,
  getRegions,
  getDistricts,
  getOperationalAreas,
  getCommunities
} = require('../controllers/locationController');


const router = express.Router();

router
    .route('/')
    .get(protect, restrictToRoles('admin', 'manager', 'entry', 'user'), getAllLocations);


router.route('/regions').get(getRegions);
router.route('/districts').get(getDistricts);
router.route('/operational_areas').get(getOperationalAreas);
router.route('/communities').get(getCommunities);


module.exports = router;