const express = require('express');
const { protect, restrictToRoles } = require('../middleware/authMiddleware');
const { getFilteredDistribution } = require('../controllers/distributionController');

const router = express.Router();

router
    .route('/')
    .get(protect, restrictToRoles('admin', 'manager', 'entry', 'user'), getFilteredDistribution); // Fetch all beneficiaries


module.exports = router;