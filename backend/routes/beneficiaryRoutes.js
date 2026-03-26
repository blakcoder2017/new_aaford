const express = require('express');
const { protect, restrictToRoles } = require('../middleware/authMiddleware');
const {  getBeneficiary, getTotalBeneficiaries, generateQrCodes, getFilteredBeneficiaries } = require('../controllers/beneficiaryController');

const router = express.Router();


router
    .route('/total-beneficiaries') // Place this specific route first
    .get(protect, restrictToRoles('admin', 'manager', 'entry', 'user'), getTotalBeneficiaries); // Get total number of beneficiaries

    router
    .route('/generate-qr-codes') // NEW: Route to trigger QR code generation
    .post(protect, restrictToRoles('admin', 'manager'), generateQrCodes); 

router
    .route('/')
    .get(protect, restrictToRoles('admin', 'manager', 'entry', 'user'), getFilteredBeneficiaries); // Fetch all beneficiaries

router
    .route('/:id') // This generic route should come last
   .get(protect, restrictToRoles('admin', 'manager', 'entry', 'user'), getBeneficiary)
   // .patch(protect, restrictToRoles('admin', 'manager', 'entry'), updateBeneficiary); // Update a beneficiary by ID

//router.get('/all', protect, restrictToRoles('admin', 'manager', 'entry'), getFilteredBeneficiaries);

module.exports = router;