const { Op, fn, col, literal } = require('sequelize'); // Import Sequelize operators and functions
const TrainingSession = require('../models/TrainingSession');
const Attendance = require('../models/Attendance');
const Beneficiary = require('../models/Beneficiary');
const Household = require('../models/Household'); // For linking
const CommunityInstitution = require('../models/CommunityInstitution'); // For linking
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/apiFeatures');
const sequelize = require('../config/connection'); 
// Helper function to define age groups
const getAgeGroup = (age) => {
    if (age <= 17) return 'Under 18';
    if (age <= 25) return '18-25';
    if (age <= 35) return '26-35';
    if (age <= 50) return '36-50';
    return '51+';
};

// 1. Track training participation by Sex
exports.getParticipationBySex = catchAsync(async (req, res, next) => {
    const participationBySex = await Attendance.findAll({
        attributes: [
            // Use fn('COUNT', ...) for aggregation
            [fn('COUNT', col('Attendance.beneficiary_id')), 'total_participants'],
            [col('Beneficiary.sex'), 'sex'] 
        ],
        include: [{
            model: Beneficiary,
            attributes: [], 
            required: true 
        }],
        group: ['Beneficiary.sex'], 
        raw: true 
    });

    res.status(200).json({
        status: 'success',
        results: participationBySex.length,
        data: {
            participation: participationBySex,
        },
    });
});

// 2. Track training participation by Age Group
exports.getParticipationByAgeGroup = catchAsync(async (req, res, next) => {

    const participantsAges = await Attendance.findAll({
        attributes: ['beneficiary_id'], 
        include: [{
            model: Beneficiary,
            attributes: ['Age'], 
            required: true
        }],
        group: ['Attendance.beneficiary_id', 'Beneficiary.Age'], 
        raw: true
    });

    const ageGroupCounts = {};
    participantsAges.forEach(p => {
        const ageGroup = getAgeGroup(p['Beneficiary.Age']); // Access Age using dot notation due to raw:true
        ageGroupCounts[ageGroup] = (ageGroupCounts[ageGroup] || 0) + 1;
    });

    const formattedAgeGroups = Object.keys(ageGroupCounts).map(group => ({
        age_group: group,
        total_participants: ageGroupCounts[group]
    })).sort((a, b) => { // Sort for consistent order
        const order = ['Under 18', '18-25', '26-35', '36-50', '51+'];
        return order.indexOf(a.age_group) - order.indexOf(b.age_group);
    });

    res.status(200).json({
        status: 'success',
        results: formattedAgeGroups.length,
        data: {
            participation: formattedAgeGroups,
        },
    });
});

// 3. Track training participation by Location (Region, District, Community)
exports.getParticipationByLocation = catchAsync(async (req, res, next) => {
    const participationByLocation = await Attendance.findAll({
        attributes: [
            [fn('COUNT', col('Attendance.beneficiary_id')), 'total_participants'],
            [col('Beneficiary.Region'), 'region'],
            [col('Beneficiary.District'), 'district'],
            [col('Beneficiary.community'), 'community']
        ],
        include: [{
            model: Beneficiary,
            attributes: [],
            required: true
        }],
        group: ['Beneficiary.Region', 'Beneficiary.District', 'Beneficiary.community'],
        raw: true,
        order: [ // Order results for better readability
            ['Beneficiary', 'Region', 'ASC'],
            ['Beneficiary', 'District', 'ASC'],
            ['Beneficiary', 'community', 'ASC']
        ]
    });

    res.status(200).json({
        status: 'success',
        results: participationByLocation.length,
        data: {
            participation: participationByLocation,
        },
    });
});

// 4. Track training participation by Farming Scale Type
exports.getParticipationByFarmingScaleType = catchAsync(async (req, res, next) => {
    const participationByScaleType = await Attendance.findAll({
        attributes: [
            [fn('COUNT', col('Attendance.beneficiary_id')), 'total_participants'],
            [col('Beneficiary.type_of_farmer'), 'farming_scale_type']
        ],
        include: [{
            model: Beneficiary,
            attributes: [],
            required: true
        }],
        group: ['Beneficiary.type_of_farmer'],
        raw: true,
        order: [
            [literal('total_participants'), 'DESC'] // Order by count descending
        ]
    });

    res.status(200).json({
        status: 'success',
        results: participationByScaleType.length,
        data: {
            participation: participationByScaleType,
        },
    });
});

// 5. Track favorite Module or Topic
exports.getFavoriteModuleTopic = catchAsync(async (req, res, next) => {
    const favoriteModules = await Attendance.findAll({
        attributes: [
            [fn('COUNT', col('Attendance.training_session_id')), 'total_attendees'],
            [col('TrainingSession.module_name'), 'module_name']
        ],
        include: [{
            model: TrainingSession,
            attributes: [],
            required: true
        }],
        group: ['TrainingSession.module_name'],
        raw: true,
        order: [
            [literal('total_attendees'), 'DESC']
        ],
        limit: 5 // Top 5 modules
    });

    const favoriteTopics = await Attendance.findAll({
        attributes: [
            [fn('COUNT', col('Attendance.training_session_id')), 'total_attendees'],
            [col('TrainingSession.training_topic'), 'training_topic']
        ],
        include: [{
            model: TrainingSession,
            attributes: [],
            required: true
        }],
        group: ['TrainingSession.training_topic'],
        raw: true,
        order: [
            [literal('total_attendees'), 'DESC']
        ],
        limit: 5 // Top 5 topics
    });

    res.status(200).json({
        status: 'success',
        data: {
            topModules: favoriteModules,
            topTopics: favoriteTopics,
        },
    });
});

// Additional insight: Participants per Training Session
exports.getParticipantsPerSession = catchAsync(async (req, res, next) => {
    const participantsPerSession = await Attendance.findAll({
        attributes: [
            [fn('COUNT', col('Attendance.beneficiary_id')), 'total_participants'],
            [col('TrainingSession.training_session_id'), 'training_session_id'],
            [col('TrainingSession.training_date'), 'training_date'],
            [col('TrainingSession.module_name'), 'module_name'],
            [col('TrainingSession.training_topic'), 'training_topic']
        ],
        include: [{
            model: TrainingSession,
            attributes: [],
            required: true
        }],
        group: [
            'TrainingSession.training_session_id',
            'TrainingSession.training_date',
            'TrainingSession.module_name',
            'TrainingSession.training_topic'
        ],
        raw: true,
        order: [
            ['TrainingSession', 'training_date', 'ASC'],
            [literal('total_participants'), 'DESC']
        ]
    });

    res.status(200).json({
        status: 'success',
        results: participantsPerSession.length,
        data: {
            participantsPerSession: participantsPerSession,
        },
    });
});

// Additional insight: Average Age of Participants per Training Topic
exports.getAverageAgePerTopic = catchAsync(async (req, res, next) => {
    const averageAgePerTopic = await Attendance.findAll({
        attributes: [
            [fn('AVG', col('Beneficiary.Age')), 'average_age'],
            [col('TrainingSession.training_topic'), 'training_topic']
        ],
        include: [{
            model: Beneficiary,
            attributes: [],
            required: true
        }, {
            model: TrainingSession,
            attributes: [],
            required: true
        }],
        group: ['TrainingSession.training_topic'],
        raw: true,
        order: [
            ['TrainingSession', 'training_topic', 'ASC']
        ]
    });

    res.status(200).json({
        status: 'success',
        results: averageAgePerTopic.length,
        data: {
            averageAgePerTopic: averageAgePerTopic,
        },
    });
});

//get training session details with attendance
// This endpoint retrieves detailed information about a specific training session, including attendance records and beneficiary details.
exports.getTrainingDetails = catchAsync(async (req, res, next) => {
    const { id } = req.params; // Get training_session_id from URL parameters

    if (!id) {
        return next(new AppError('Training session ID is required.', 400));
    }

    const trainingSession = await TrainingSession.findByPk(id, {
        include: [{
            model: Attendance,
            attributes: ['attendance_id', 'attendance_status', 'created_at'], // Select specific attendance attributes
            include: [{
                model: Beneficiary,
                // Select specific beneficiary attributes to avoid excessive data
                attributes: ['beneficiary_id', 'name', 'sex', 'Age', 'phone_number', 'email_address', 'Region', 'District', 'community', 'type_of_farmer'],
                required: true, // Only include attendance records that have a linked beneficiary
                include: [ // Include Household and Community Institution for more context
                    { model: Household, attributes: ['household_id', 'Name_of_Household_head'] },
                    { model: CommunityInstitution, attributes: ['ci_id', 'Name'] }
                ]
            }],
            required: false // LEFT JOIN Attendance so we still get training session even if no attendees
        }],
        // Exclude timestamps from the main training session object itself
        attributes: { exclude: ['created_at', 'updated_at'] }
    });

    if (!trainingSession) {
        return next(new AppError('Training session not found with that ID.', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            trainingSession,
        },
    });
});


// NEW: Get Total Unique Beneficiaries Trained
exports.getTotalUniqueBeneficiariesTrained = catchAsync(async (req, res, next) => {
    const result = await Attendance.findAll({
        attributes: [
            [fn('COUNT', fn('DISTINCT', col('beneficiary_id'))), 'total_unique_beneficiaries']
        ],
        raw: true // Get raw count
    });

    const totalUnique = result[0] ? result[0].total_unique_beneficiaries : 0;

    res.status(200).json({
        status: 'success',
        data: {
            totalUniqueBeneficiariesTrained: totalUnique,
        },
    });
});

// NEW: Get Average Attendance Per Session
exports.getAverageAttendancePerSession = catchAsync(async (req, res, next) => {
    const totalParticipantsPerSession = await Attendance.findAll({
        attributes: [
            'training_session_id', // Group by session ID
            [fn('COUNT', col('beneficiary_id')), 'participants_count'] // Count participants per session
        ],
        group: ['training_session_id'],
        raw: true
    });

    if (totalParticipantsPerSession.length === 0) {
        return res.status(200).json({
            status: 'success',
            data: {
                averageAttendancePerSession: 0,
                totalSessionsWithAttendance: 0
            },
        });
    }

    const totalAttendanceSum = totalParticipantsPerSession.reduce((acc, curr) => acc + parseInt(curr.participants_count, 10), 0);
    const totalSessions = totalParticipantsPerSession.length; // Number of sessions that had at least one participant

    const averageAttendance = totalSessions > 0 ? (totalAttendanceSum / totalSessions) : 0;

    res.status(200).json({
        status: 'success',
        data: {
            averageAttendancePerSession: parseFloat(averageAttendance.toFixed(2)), // Format to 2 decimal places
            totalSessionsWithAttendance: totalSessions
        },
    });
});


exports.getTotalTrainings = catchAsync(async (req, res, next) => {
    const totalSessions = await TrainingSession.count(); // Sequelize's count method

    res.status(200).json({
        status: 'success',
        data: {
            totalTrainings: totalSessions,
        },
    });
});

exports.getQuarterlyTrainingInsights = catchAsync(async (req, res, next) => {

    const castedDateColumn = 'CAST(TrainingSession.training_date AS DATE)';
    const yearSql = `YEAR(${castedDateColumn})`;
    const quarterSql = `QUARTER(${castedDateColumn})`;
    const quarterStringSql = `CONCAT(${yearSql}, '-Q', ${quarterSql})`;


    const aggregationAttributes = [
        [
            literal(quarterStringSql),
            'quarter',
        ],
  
        [fn('COUNT', fn('DISTINCT', col('TrainingSession.training_session_id'))), 'total_sessions'],
        [fn('COUNT', col('Attendances.beneficiary_id')), 'total_participants'],
    ];

    const groupingCriteria = [
        literal(quarterStringSql) // Group by the exact same CONCAT expression
    ];

    const orderingCriteria = [
        ['quarter', 'ASC'], // Order by the 'quarter' alias directly
    ];

    try {
        const data = await TrainingSession.findAll({
            attributes: aggregationAttributes,
            include: [{
                model: Attendance,
                attributes: [],
                required: true, // INNER JOIN: Ensures only sessions with attendance are included
            }],
            group: groupingCriteria,
            order: orderingCriteria,
            raw: true,
        });

        res.status(200).json({
            status: 'success',
            data: {
                quarterlyInsights: data,
            },
        });
    } catch (error) {
        console.error('Error fetching quarterly training insights:', error);
        if (error.name === 'SequelizeDatabaseError') {
            console.error('SQL Error details:', error.parent && error.parent.sql);
            let errorMessage = `Database error during quarterly insights aggregation: ${error.message}.`;
            if (error.parent && error.parent.code === 'ER_WRONG_FIELD_WITH_GROUP') {
                 errorMessage += ` This often happens with 'sql_mode=only_full_group_by'. Ensure all non-aggregated SELECTed columns are in the GROUP BY clause, or are functionally dependent on them.`;
            }
            return next(new AppError(errorMessage, 500));
        }
        next(error);
    }
});

exports.getTrainingByRegion = catchAsync(async (req, res, next) => {
    const data = await TrainingSession.findAll({
      attributes: [
        ['Region', 'region_name'], // Select the Region column and alias it
        [fn('COUNT', fn('DISTINCT', col('TrainingSession.training_session_id'))), 'total_sessions'],
        [fn('COUNT', col('Attendances.beneficiary_id')), 'total_participants'], // Counts each attendance entry
      ],
      include: [{
        model: Attendance,
        attributes: [], // We don't need attributes from Attendance directly, just for the join and count
        required: true, // INNER JOIN: Only include training sessions that have attendance records
      }],
      group: ['TrainingSession.Region'], // Group the results by Region
      order: [
        ['Region', 'ASC'] // Order the regions alphabetically
      ],
      raw: true, // Return plain data objects
    });

    res.status(200).json({
      status: 'success',
      results: data.length,
      data: {
        trainingByRegion: data,
      },
    });
});

exports.getAverageAgeOfParticipants = catchAsync(async (req, res, next) => {
    const result = await Beneficiary.findAll({
        attributes: [
            [fn('AVG', col('Age')), 'average_age']
        ],
        where: {
            Age: {
                [Op.ne]: null // Ensure age is not null
            }
        },
        raw: true
    });

    const averageAge = result[0] ? parseFloat(result[0].average_age).toFixed(2) : 0;

    res.status(200).json({
        status: 'success',
        data: {
            averageAge: averageAge,
        },
    });
});

// exports.getFilteredTrainingSessions = catchAsync(async (req, res, next) => {
//     const { dateFrom, dateTo, region, district, community, trainingModule } = req.query;

//     // 1. Initialize APIFeatures and build base options
//     const features = new APIFeatures(req.query);
//     let sequelizeOptions = features.filter().sort().limitFields().paginate().getOptions();

//     // 2. Apply custom where conditions
//     const customWhereConditions = {};
//     if (dateFrom && dateTo) {
//         customWhereConditions.training_date = { [Op.between]: [dateFrom, dateTo] };
//     } else if (dateFrom) {
//         customWhereConditions.training_date = { [Op.gte]: dateFrom };
//     } else if (dateTo) {
//         customWhereConditions.training_date = { [Op.lte]: dateTo };
//     }

//     if (region) { customWhereConditions.Region = region; }
//     if (district) { customWhereConditions.District = district; }
//     if (community) { customWhereConditions.Community = community; }
//     if (trainingModule) { customWhereConditions.module_name = trainingModule; }

//     sequelizeOptions.where = { ...sequelizeOptions.where, ...customWhereConditions };

//     // Console log the WHERE clause
//     console.log("WHERE clause for filtered trainings:", sequelizeOptions.where);

//     // --- Fetch the paginated list of training sessions ---
//     const { count, rows: trainings } = await TrainingSession.findAndCountAll(sequelizeOptions);

//     // --- Calculate total participants for the filtered set using a raw query ---
//     let totalParticipantsForFilteredSet = 0;
//     if (count > 0) { // Only perform this aggregation if there are potential trainings matching the filter
//         try {
//             // Build the WHERE clause string based on sequelizeOptions.where
//             // This is a simplified conversion. For very complex WHERE clauses,
//             // you might need a utility to convert Sequelize's where object to SQL string.
//             // For simple cases, we can construct it.
//             let whereClauseString = '';
//             const whereKeys = Object.keys(sequelizeOptions.where);
//             if (whereKeys.length > 0) {
//                 const conditions = whereKeys.map(key => {
//                     const value = sequelizeOptions.where[key];
//                     if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
//                         // Handle Sequelize operators like Op.between, Op.gte etc.
//                         if (Op.between in value) {
//                             return `${key} BETWEEN '${value[Op.between][0]}' AND '${value[Op.between][1]}'`;
//                         } else if (Op.gte in value) {
//                             return `${key} >= '${value[Op.gte]}'`;
//                         } else if (Op.lte in value) {
//                             return `${key} <= '${value[Op.lte]}'`;
//                         }
//                         // Add more Op handlers if needed
//                     }
//                     // Default for direct equality or string values
//                     return `${key} = '${value}'`;
//                 });
//                 whereClauseString = `WHERE ${conditions.join(' AND ')}`;
//             }

//             // Construct the raw SQL query
//             const rawSql = `
//                 SELECT
//                     COUNT(DISTINCT T2.beneficiary_id) AS total_filtered_participants
//                 FROM
//                     Training_Sessions AS T1
//                 INNER JOIN
//                     Attendance AS T2 ON T1.training_session_id = T2.training_session_id
//                 ${whereClauseString};
//             `;
//             console.log("Raw SQL for participant aggregation:", rawSql); // Log the raw SQL

//             const [results] = await sequelize.query(rawSql);
//             // The result structure of sequelize.query can vary. For simple SELECT COUNT, it's often an array of objects.
//             totalParticipantsForFilteredSet = results[0] ? parseInt(results[0].total_filtered_participants || 0, 10) : 0;
            
//             console.log("Total Participants in Filtered Set:", totalParticipantsForFilteredSet);

//         } catch (aggError) {
//             console.error("Error during participant aggregation (raw query):", aggError);
//             // Re-throw the error or handle it gracefully, e.g., return 0
//             return next(aggError); // Pass the error up
//         }
//     }

//     res.status(200).json({
//         status: 'success',
//         results: trainings.length,
//         total: count,
//         totalParticipantsInFilteredSet: totalParticipantsForFilteredSet,
//         data: {
//             trainings: trainings,
//         },
//     });
// });

exports.getFilteredTrainingSessions = catchAsync(async (req, res, next) => {
  // 1. Destructure relevant query params
  const { dateFrom, dateTo, region, district, community, trainingModule, gender, ageRange } = req.query;

  // 2. Create a copy of req.query for APIFeatures and REMOVE specific filter keys
  //    that will be handled by your customWhereConditions.
  const apiFeaturesQuery = { ...req.query };
  delete apiFeaturesQuery.dateFrom;      // <--- ADD THIS
  delete apiFeaturesQuery.dateTo;        // <--- ADD THIS
  delete apiFeaturesQuery.trainingModule; // <--- KEEP THIS from previous fix
  delete apiFeaturesQuery.gender;        // <--- ADD THIS for gender filter
  delete apiFeaturesQuery.ageRange;      // <--- ADD THIS for age range filter

  // Optional: Also delete 'region', 'district', 'community' if your APIFeatures
  // is *not* handling them and you want your customWhereConditions to be authoritative.
  // If APIFeatures is designed to handle these, then don't delete them here.
  // delete apiFeaturesQuery.region;
  // delete apiFeaturesQuery.district;
  // delete apiFeaturesQuery.community;


  // 3. Initialize APIFeatures with the MODIFIED query
  const features = new APIFeatures(apiFeaturesQuery);
  let sequelizeOptions = features.filter().sort().limitFields().paginate().getOptions();

  // 4. Apply custom where conditions
  const customWhereConditions = {};

  // Date Filters (logic remains the same, as format is YYYY-MM-DD)
  if (dateFrom && dateTo) {
    customWhereConditions.training_date = { [Op.between]: [dateFrom, dateTo] };
  } else if (dateFrom) {
    customWhereConditions.training_date = { [Op.gte]: dateFrom };
  } else if (dateTo) {
    customWhereConditions.training_date = { [Op.lte]: dateTo };
  }

  // Geographic Filters (assuming these are correctly handled by your `customWhereConditions` and not APIFeatures)
  if (region) { customWhereConditions.Region = region; }
  if (district) { customWhereConditions.District = district; }
  if (community) { customWhereConditions.Community = community; }

  // Training Module filter (using portable lower() for case-insensitivity)
  if (trainingModule) {
    customWhereConditions.module_name = sequelize.where(
      sequelize.fn('lower', sequelize.col('module_name')),
      sequelize.fn('lower', trainingModule)
    );
  }

  // 5. Merge APIFeatures' where clause with custom conditions
  //    Now, `sequelizeOptions.where` should only contain `training_date`, `module_name`, `Region`, `District`, `Community`
  sequelizeOptions.where = { ...sequelizeOptions.where, ...customWhereConditions };

  // Clean up the where clause to remove any invalid options
  if (sequelizeOptions.where) {
    // Remove any non-sequelize properties that might have been added
    delete sequelizeOptions.where.mode;
    delete sequelizeOptions.where.limit;
    delete sequelizeOptions.where.offset;
    delete sequelizeOptions.where.page;
    
    // If where clause is empty after cleanup, set it to undefined
    if (Object.keys(sequelizeOptions.where).length === 0) {
      sequelizeOptions.where = undefined;
    }
  }

  // --- DEBUGGING LOGS (CRITICAL TO VERIFY THE FIX) ---
  console.log("\n--- Backend Filter Debugging ---");
  console.log("Original Request Query Parameters:", req.query);
  console.log("Query Parameters for APIFeatures (after modification):", apiFeaturesQuery);
  console.log("Frontend Filters Passed to Backend (after parsing):", { dateFrom, dateTo, region, district, community, trainingModule, gender, ageRange });
  console.log("Final Sequelize WHERE clause (for findAndCountAll):", sequelizeOptions.where);
  console.log("Pagination Options:", { limit: sequelizeOptions.limit, offset: sequelizeOptions.offset });
  console.log("--- End Debugging ---\n");

  // --- Fetch the paginated list of training sessions ---
  const { count, rows: trainings } = await TrainingSession.findAndCountAll({
    ...sequelizeOptions,
    include: [
      {
        model: Attendance,
        required: false, // Use LEFT JOIN to include trainings even without attendance
        include: [
          {
            model: Beneficiary,
            required: false,
            include: [
              {
                model: Household,
                required: false
              },
              {
                model: CommunityInstitution,
                required: false
              }
            ]
          }
        ]
      }
    ]
  });

  // --- Calculate total participants for the filtered set using a raw query with gender and age filtering ---
  let totalParticipantsForFilteredSet = 0;
  if (count > 0) {
    try {
      let rawWhereClause = '';
      const whereConditions = [];

      // Re-evaluate this part carefully for accuracy.
      // The `finalWhereObject` from `sequelizeOptions.where` is what needs to be translated.
      const finalWhereObject = sequelizeOptions.where;
      for (const key in finalWhereObject) {
        if (finalWhereObject.hasOwnProperty(key)) {
          const value = finalWhereObject[key];

          if (key === 'training_date' && typeof value === 'object' && value !== null) {
            if (Op.between in value) {
              whereConditions.push(`training_date BETWEEN '${value[Op.between][0]}' AND '${value[Op.between][1]}'`);
            } else if (Op.gte in value) {
              whereConditions.push(`training_date >= '${value[Op.gte]}'`);
            } else if (Op.lte in value) {
              whereConditions.push(`training_date <= '${value[Op.lte]}'`);
            }
          } else if (key === 'module_name' && typeof value === 'object' && value !== null && value.logic && value.logic.fn === 'lower') {
            // Re-use the original trainingModule from req.query as it's cleaner for raw SQL
            const moduleValue = req.query.trainingModule;
            if (moduleValue) {
               whereConditions.push(`LOWER(module_name) = LOWER('${moduleValue}')`);
            }
          }
          // Handle direct string matches like 'Region', 'District', 'Community'
          else if (typeof value === 'string') {
            whereConditions.push(`${key} = '${value}'`);
          }
          // Add other cases if APIFeatures or other custom conditions add complex AND/OR, etc.
        }
      }

      // Add gender and age range filters to the participant query
      if (gender && gender.toLowerCase() !== 'all') {
        whereConditions.push(`ben.sex = '${gender}'`);
      }

      if (ageRange && Array.isArray(ageRange) && ageRange.length === 2) {
        whereConditions.push(`ben.Age BETWEEN ${ageRange[0]} AND ${ageRange[1]}`);
      }

      if (whereConditions.length > 0) {
        rawWhereClause = `WHERE ${whereConditions.join(' AND ')}`;
      }

      const rawSql = `
        SELECT
          COUNT(DISTINCT T2.beneficiary_id) AS total_filtered_participants
        FROM
          Training_Sessions AS T1
        INNER JOIN
          Attendance AS T2 ON T1.training_session_id = T2.training_session_id
        INNER JOIN
          Beneficiaries AS ben ON T2.beneficiary_id = ben.beneficiary_id
        ${rawWhereClause};
      `;
      console.log("Raw SQL for participant aggregation:", rawSql);

      const [results] = await sequelize.query(rawSql);
      totalParticipantsForFilteredSet = results[0] ? parseInt(results[0].total_filtered_participants || 0, 10) : 0;
      console.log("Total Participants in Filtered Set:", totalParticipantsForFilteredSet);

    } catch (aggError) {
      console.error("Error during participant aggregation (raw query):", aggError);
      return next(new AppError('Failed to calculate total participants.', 500));
    }
  }

  res.status(200).json({
    status: 'success',
    results: trainings.length,
    total: count,
    totalParticipantsInFilteredSet: totalParticipantsForFilteredSet,
    data: {
      trainings: trainings,
    },
  });
});

exports.getBeneficiaryProgramBreakdown = catchAsync(async (req, res, next) => {
    const result = await Beneficiary.findAll({
        attributes: [
            // Total number of all beneficiaries
            [fn('COUNT', col('beneficiary_id')), 'total_beneficiaries'],

            // Count for 'Agric Only'
            [
                fn('SUM', literal("CASE WHEN agric = 'yes' AND nutrition = 'no' THEN 1 ELSE 0 END")),
                'agric_only'
            ],

            // Count for 'Nutrition Only'
            [
                fn('SUM', literal("CASE WHEN agric = 'no' AND nutrition = 'yes' THEN 1 ELSE 0 END")),
                'nutrition_only'
            ],

            // Count for the intersection: Both 'Agric' and 'Nutrition'
            [
                fn('SUM', literal("CASE WHEN agric = 'yes' AND nutrition = 'yes' THEN 1 ELSE 0 END")),
                'both_agric_and_nutrition'
            ]
        ],
        raw: true // Ensures a plain object is returned
    });

    // The result is an array with one object, so we access the first element.
    // We parse the counts and default to 0 if the table is empty or no matches are found.
    const stats = result[0] ? {
        total_beneficiaries: parseInt(result[0].total_beneficiaries || 0, 10),
        agric_only: parseInt(result[0].agric_only || 0, 10),
        nutrition_only: parseInt(result[0].nutrition_only || 0, 10),
        both_agric_and_nutrition: parseInt(result[0].both_agric_and_nutrition || 0, 10)
    } : {
        total_beneficiaries: 0,
        agric_only: 0,
        nutrition_only: 0,
        both_agric_and_nutrition: 0
    };


    res.status(200).json({
        status: 'success',
        data: {
            breakdown: stats,
        },
    });
});
