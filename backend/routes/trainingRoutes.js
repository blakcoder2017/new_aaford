const express = require('express');
const { protect, restrictToRoles } = require('../middleware/authMiddleware');

const { getModule } = require('../controllers/trainingController')

const router = express.Router();

router
    .route('/all')
    .get(protect, restrictToRoles('admin', 'manager', 'entry', 'user'), getModule);


module.exports = router;