const Household = require('../models/Household');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError'); // Make sure this path is correct
const { Op } = require('sequelize');
const sequelize = require('../config/connection'); // Make sure this path is correct

// Helper function to check if a value is "valid" for filtering/searching
// This replaces your `isValid` function.
const isNotNullOrEmpty = (value) => {
  return value !== null && value !== undefined && String(value).trim() !== '';
};

exports.getAllHouseholds = catchAsync(async (req, res, next) => {
    // Destructure all expected query parameters
    const {
        searchTerm,
        region,    
        district,  
        community, 
        vc,
        mode = 'paginated',
        page = 1,
        limit = 30, // Default limit
    } = req.query;

    const whereConditions = {}; // Use a single object for all conditions

    // 1. Search Term (Household ID or Name of Household Head)
    if (isNotNullOrEmpty(searchTerm)) {
        const keyword = `%${String(searchTerm).trim()}%`; // Ensure searchTerm is string
        whereConditions[Op.or] = [
            { household_id: { [Op.like]: keyword } },
            { Name_of_Household_head: { [Op.like]: keyword } },
            { vc: { [Op.like]: keyword } }
        ];
    }

    // 2. Other Filters (Region, District, Community, Status)
    // Add these if you want to filter by them here
    if (isNotNullOrEmpty(region)) {
        whereConditions.Region = region; // Assuming column name is 'Region'
    }
    if (isNotNullOrEmpty(district)) {
        whereConditions.District = district; // Assuming column name is 'District'
    }
    if (isNotNullOrEmpty(community)) {
        whereConditions.Community = community; // Assuming column name is 'Community'
    }
       if (isNotNullOrEmpty(vc)) {
        whereConditions.VC = vc; // Assuming column name is 'Community'
    }
    
 
    // Sequelize options for findAndCountAll
    const options = {
        where: whereConditions, // Apply all collected where conditions
        // Add order/sort options if needed, e.g.:
        // order: [['created_at', 'DESC']]
    };

    // Apply pagination based on 'mode'
    const parsedPage = parseInt(page, 10);
    const parsedLimit = parseInt(limit, 10);

    if (mode === 'paginated') {
        options.offset = (parsedPage - 1) * parsedLimit;
        options.limit = parsedLimit;
    } else {
        // If mode is 'all', ensure no offset/limit are applied
        delete options.offset;
        delete options.limit;
    }

    // --- DEBUGGING LOGS ---
    console.log("\n--- Backend Households Filter Debugging ---");
    console.log("Request Query Parameters:", req.query);
    console.log("Final Sequelize WHERE clause:", options.where);
    console.log("Final Sequelize Options (incl. pagination):", options);
    console.log("--- End Debugging ---\n");

    const { count, rows } = await Household.findAndCountAll(options);

    // Calculate totalPages for response
    const totalPages = mode === 'paginated' ? Math.ceil(count / parsedLimit) : 1;

    res.status(200).json({
        status: 'success',
        results: rows.length, // Number of households on the current page
        total: count,         // Total households matching filters (across all pages)
        page: parsedPage,
        limit: parsedLimit,
        totalPages: totalPages,
        data: {
            households: rows,
        },
    });
});

exports.getHousehold = catchAsync(async (req, res, next) => {
    const household = await Household.findByPk(req.params.id);

    if (!household) {
        return res.status(404).json({
            status: 'fail',
            message: 'No household found with that ID',
        });
    }

    res.status(200).json({
        status: 'success',
        data: {
            household,
        },
    });
});

exports.updateHousehold = catchAsync(async (req, res, next) => {
    const household = await Household.findByPk(req.params.id);

    if (!household) {
        return res.status(404).json({
            status: 'fail',
            message: 'No household found with that ID',
        });
    }

    try {
        const updatedHousehold = await household.update(req.body);

        res.status(200).json({
            status: 'success',
            data: {
                household: updatedHousehold,
            },
        });
    } catch (err) {
        return res.status(400).json({
            status: 'fail',
            message: 'Failed to update household. Please check your input.',
            error: err.message,
        });
    }
});

