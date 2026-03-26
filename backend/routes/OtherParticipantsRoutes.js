const express = require('express');
const { protect, restrictToRoles } = require('../middleware/authMiddleware');
const { getFilteredOtherParticipants } = require('../controllers/otherParticipantsController');

// /server/routes/OtherParticipantsRoutes.js

const router = express.Router();

// Example: Get all other participants
router
.route('/')
.get(protect, restrictToRoles('admin', 'manager', 'entry', 'user'), getFilteredOtherParticipants);



module.exports = router;