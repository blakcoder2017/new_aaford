const Beneficiary = require('../models/Beneficiary');
const catchAsync = require('../utils/catchAsync');
const QRCode = require('qrcode'); // ADDED: Import the qrcode library
const path = require('path');     // FIXED: Correctly import the path module
const fs = require('fs');         // ADDED: For file system operations
const { Op } = require('sequelize');

exports.getbeneficiaries= catchAsync(async (req, res, next) => {
    // 1. Create an instance of APIFeatures with the query string from req.query
const data = await Beneficiary.findAll();
res.status(200).json({
    status: 'success',
    results: data.length, // Total number of beneficiaries
    data: {
        beneficiaries: data, // The list of beneficiaries
    },
});
});
 

exports.getTotalBeneficiaries = catchAsync(async (req, res, next) => {
    const totalBeneficiaries = await Beneficiary.count();

    return res.status(200).json({
        status: 'success',
        data: {
            totalBeneficiaries: totalBeneficiaries,
        },
    });
});
exports.generateQrCodes = catchAsync(async (req, res, next) => {
    const qrcodeDir = path.join(__dirname, '..', 'qrcodes');
    

    if (!fs.existsSync(qrcodeDir)) {
        fs.mkdirSync(qrcodeDir, { recursive: true });
        console.log(`Created QR code directory: ${qrcodeDir}`);
    }

    // Find beneficiaries that either don't have a qr_code_path or it's empty/null
    const beneficiariesToProcess = await Beneficiary.findAll({
        where: {
            [Op.or]: [
                { qr_code_path: { [Op.eq]: null } },
                { qr_code_path: { [Op.eq]: '' } }
            ]
        }
    });

    if (beneficiariesToProcess.length === 0) {
        return res.status(200).json({
            status: 'success',
            message: 'No beneficiaries found requiring QR code generation.',
            generatedCount: 0,
        });
    }

    const generatedQrCodes = [];
    for (const beneficiary of beneficiariesToProcess) {
        const qrCodeData = beneficiary.beneficiary_id; // Using beneficiary_id for now
        const qrCodeFileName = `${beneficiary.beneficiary_id}.png`;
        const qrCodeFilePath = path.join(qrcodeDir, qrCodeFileName);
        // The web path is relative to your public server (e.g., if Express serves static files from root)
        const qrCodeWebPath = `/qrcode/${qrCodeFileName}`; 

        try {
            await QRCode.toFile(qrCodeFilePath, qrCodeData, {
                errorCorrectionLevel: 'H', // High error correction
                type: 'png',
                width: 256 // Adjust size as needed
            });

            // Update the beneficiary record with the QR code path
            beneficiary.qr_code_path = qrCodeWebPath;
            await beneficiary.save(); // Save the updated beneficiary record

            generatedQrCodes.push({
                beneficiaryId: beneficiary.beneficiary_id,
                qrCodePath: qrCodeWebPath,
            });
            console.log(`Generated QR code for beneficiary ${beneficiary.beneficiary_id} at ${qrCodeFilePath}`);

        } catch (error) {
            console.error(`Error generating QR code for beneficiary ${beneficiary.beneficiary_id}:`, error);
            // Optionally, handle specific errors or log more details
        }
    }

    res.status(200).json({
        status: 'success',
        message: `Successfully generated QR codes for ${generatedQrCodes.length} beneficiaries.`,
        generatedCount: generatedQrCodes.length,
        generatedQrCodes: generatedQrCodes,
    });
});

const isValidParam = (value) =>
  value && value.trim() !== '' && !['All', 'All Regions', 'All Districts', 'All Communities', 'All Genders'].includes(value.trim());




const isValid = (val) => val && val.trim() !== '' && !['All', 'All Regions', 'All Districts', 'All Communities', 'All Genders'].includes(val);


exports.getFilteredBeneficiaries = catchAsync(async (req, res, next) => {
  const {
    region,
    district,
    community,
    agric,
    nutrition,
    sex,
    ci_id,
    searchTerm,
    sortBy,
    sortOrder,
    page = 1,
    limit = 10,
    mode = 'paginated',
  } = req.query;

  const filters = {};
  const searchConditions = [];

  // Apply filter fields
  if (isValid(region)) filters.Region = region.trim();
  if (isValid(district)) filters.District = district.trim();
  if (isValid(community)) filters.Community = community.trim();
  if (isValid(sex)) filters.sex = sex.trim();
  if (isValid(agric)) filters.agric = agric.trim();
  if (isValid(nutrition)) filters.nutrition = nutrition.trim();
  if (isValid(ci_id)) filters.ci_id = ci_id.trim();

  // Apply search term with OR logic
  if (isValid(searchTerm)) {
    const keyword = `%${searchTerm.trim()}%`;
    searchConditions.push(
      { beneficiary_id: { [Op.like]: keyword } },
      { name: { [Op.like]: keyword } },
      { phone_number: { [Op.like]: keyword } },
      { ci_id: { [Op.like]: keyword } }
    );
  }

  const where = {
    ...filters,
    ...(searchConditions.length > 0 ? { [Op.or]: searchConditions } : {})
  };

  const options = { where };

  const sortableFields = new Set(['ci_id']);
  if (isValid(sortBy) && sortableFields.has(sortBy.trim())) {
    const direction = String(sortOrder).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    options.order = [[sortBy.trim(), direction]];
  }

  if (mode === 'paginated') {
    const offset = (parseInt(page) - 1) * parseInt(limit);
    options.offset = offset;
    options.limit = parseInt(limit);
  }

  const { count, rows } = await Beneficiary.findAndCountAll(options);

  res.status(200).json({
    status: 'success',
    results: rows.length,
    total: count,
    page: mode === 'paginated' ? parseInt(page) : 1,
    limit: mode === 'paginated' ? parseInt(limit) : count,
    totalPages: mode === 'paginated' ? Math.ceil(count / limit) : 1,
    totalParticipantsInFilteredSet: count,
    data: {
      beneficiaries: rows,
    },
  });
});


exports.getBeneficiary = catchAsync(async (req, res, next) => {
    const beneficiary = await Beneficiary.findByPk(req.params.id);

    if (!beneficiary) {
        //return next(new AppError('No beneficiary found with that ID', 404));
        res.status(404).json({
            status: 'fail',
            message: 'No beneficiary found with that ID',
        });
    }

    res.status(200).json({
        status: 'success',
        data: {
            beneficiary,
        },
    });
});
