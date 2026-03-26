const express = require('express');
const { protect, restrictToRoles } = require('../middleware/authMiddleware');
const { getAllHouseholds, getHousehold, updateHousehold } = require('../controllers/houseHoldsController');

const router = express.Router();
router
    .route('/')
    .get(protect, restrictToRoles('admin', 'manager', 'entry', 'user'), getAllHouseholds); // Fetch all households 

router
    .route('/:id')
    .get(protect, restrictToRoles('admin', 'manager', 'entry', 'user'), getHousehold) // Fetch a single household by ID
    .patch(protect, restrictToRoles('admin', 'manager', 'entry', 'user'), updateHousehold); // Update a household by ID     

module.exports = router;