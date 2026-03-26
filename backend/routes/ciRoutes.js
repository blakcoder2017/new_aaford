const express
    = require('express');

const { protect, restrictToRoles } = require('../middleware/authMiddleware');
const { getAllCommunityInstitutions, getCommunityInstitution, updateCommunityInstitution } = require('../controllers/ciController');
const router = express.Router();

// Route to get all community institutions
router
    .route('/')
    .get(protect, restrictToRoles('admin', 'manager', 'entry'), getAllCommunityInstitutions); // Fetch all community institutions

// Route to get a single community institution by ID and update it
router
    .route('/:id')
    .get(protect, restrictToRoles('admin', 'manager', 'entry'), getCommunityInstitution) // Fetch a single community institution by ID
    .patch(protect, restrictToRoles('admin', 'manager', 'entry'), updateCommunityInstitution); // Update a community institution by ID

module.exports = router;