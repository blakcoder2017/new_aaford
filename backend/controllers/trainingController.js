const TrainingSession = require('../models/TrainingSession');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { Op } = require('sequelize');
const sequelize = require('../config/connection'); // Ensure this path is correct

exports.getModule = catchAsync(async (req, res, next) => {
    // 1. Fetch distinct module names
    const result = await TrainingSession.findAll({
        attributes: [
            [sequelize.fn('DISTINCT', sequelize.col('module_name')), 'moduleName']
        ],
        raw: true 
    });

    const trainingModuleNames = result.map(item => item.moduleName);


    res.status(200).json({
        status: 'success',
        results: trainingModuleNames.length, 
        data: {
            training_modules: trainingModuleNames, 
        }
    });
});