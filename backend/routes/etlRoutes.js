const express = require('express');
const multer = require('multer');
const { protect, restrictToRoles } = require('../middleware/authMiddleware');
const { uploadDataAndRunETL } = require('../controllers/etlController'); // Unified controller

const router = express.Router();

const upload = multer({ dest: 'uploads/' }); // Temporary storage for uploaded files

// Unified Endpoint for uploading a single Excel file.
// This endpoint now exclusively expects one Excel file via the 'excelFile' field.
router.post('/upload-data',
    protect,
    restrictToRoles('admin', 'manager', 'entry', 'user'),
    upload.single('excelFile'), // Expects a single file under the field name 'excelFile'
    uploadDataAndRunETL // The consolidated controller function
);

module.exports = router;
