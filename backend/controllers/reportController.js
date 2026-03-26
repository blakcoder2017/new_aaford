// const { Op, Sequelize } = require('sequelize');
// const sequelize = require('../config/connection'); // Import the main sequelize instance
// const Beneficiary = require('../models/Beneficiary');
// const Household = require('../models/Household');
// const CommunityInstitution = require('../models/CommunityInstitution');
// const TrainingSession = require('../models/TrainingSession');
// const Attendance = require('../models/Attendance');
// const catchAsync = require('../utils/catchAsync');
// const AppError = require('../utils/AppError');

// // --- HELPER FUNCTIONS (UNCHANGED) ---
// const buildBeneficiaryWhereClause = (filters = {}) => {
//     // ... existing implementation ...
//     const whereClause = {};
//     for (const key in filters) {
//         if (filters.hasOwnProperty(key)) {
//             const filterValue = filters[key];
//             if (key === 'ageRange' && Array.isArray(filterValue) && filterValue.length === 2) {
//                 whereClause.Age = { [Op.between]: filterValue };
//             } else if (key === 'searchTerm' && typeof filterValue === 'string' && filterValue.trim() !== '') {
//                 const keyword = `%${filterValue.trim()}%`;
//                 whereClause[Op.or] = [
//                     { beneficiary_id: { [Op.like]: keyword } },
//                     { name: { [Op.like]: keyword } },
//                     { phone_number: { [Op.like]: keyword } },
//                 ];
//             } else if (typeof filterValue === 'string' && filterValue.trim() !== '' && filterValue.toLowerCase() !== 'all') {
//                 whereClause[key] = filterValue;
//             } else if (Array.isArray(filterValue) && filterValue.length > 0) {
//                 whereClause[key] = { [Op.in]: filterValue };
//             }
//         }
//     }
//     return whereClause;
// };

// const buildTrainingWhereClause = (filters = {}) => {
//     // ... existing implementation ...
//     const whereClause = {};
//     for (const key in filters) {
//         if (filters.hasOwnProperty(key)) {
//             const filterValue = filters[key];
//             if (key === 'dateRange' && Array.isArray(filterValue) && filterValue.length === 2) {
//                 whereClause.start_date = { [Op.between]: [new Date(filterValue[0]), new Date(filterValue[1])] };
//             } else if (typeof filterValue === 'string' && filterValue.trim() !== '' && filterValue.toLowerCase() !== 'all') {
//                 whereClause[key] = filterValue;
//             } else if (Array.isArray(filterValue) && filterValue.length > 0) {
//                 whereClause[key] = { [Op.in]: filterValue };
//             }
//         }
//     }
//     return whereClause;
// };


// // --- CORE REPORT GENERATION LOGIC ---
// exports.generateReport = catchAsync(async (req, res, next) => {
//     const { reportType, fields, filters, sort, pagination } = req.body;

//     if (!reportType) {
//         return next(new AppError('The "reportType" field is required.', 400));
//     }
//     if (!fields || !Array.isArray(fields) || fields.length === 0) {
//         return next(new AppError('The "fields" array is required.', 400));
//     }

//     const page = parseInt(pagination?.page, 10) || 1;
//     const limit = parseInt(pagination?.limit, 10) || 50;
//     const offset = (page - 1) * limit;

//     let result;

//     switch (reportType) {
//         // --- CASE 1: BENEFICIARY REPORT (UNCHANGED) ---
//         case 'beneficiary':
//             const beneficiaryAttributes = fields.filter(field => !field.includes('.'));
//             const beneficiaryIncludes = [];
//             const householdFields = fields.filter(f => f.startsWith('Household.')).map(f => f.split('.')[1]);
//             if (householdFields.length > 0) {
//                 beneficiaryIncludes.push({ model: Household, attributes: householdFields, required: false });
//             }
//             const ciFields = fields.filter(f => f.startsWith('CommunityInstitution.')).map(f => f.split('.')[1]);
//             if (ciFields.length > 0) {
//                 beneficiaryIncludes.push({ model: CommunityInstitution, attributes: ciFields, required: false });
//             }

//             result = await Beneficiary.findAndCountAll({
//                 attributes: beneficiaryAttributes,
//                 where: buildBeneficiaryWhereClause(filters),
//                 include: beneficiaryIncludes,
//                 order: [[sort?.field || 'name', sort?.direction || 'ASC']],
//                 offset,
//                 limit,
//                 distinct: true
//             });
//             break;

//         // --- CASE 2: TRAINING REPORT (REFACTORED TO USE RAW SQL) ---
//         case 'training': {
//             const { includeAttendees = false, attendeeFilters = {}, attendeeFields = ['beneficiary_id', 'name', 'sex'] } = req.body;
//             let rows = [];
//             let totalCount = 0;

//             // Build WHERE clauses for both main query and attendee sub-query
//             const trainingWhere = buildTrainingWhereClause(filters);
//             const attendeeWhere = buildBeneficiaryWhereClause(attendeeFilters);

//             // Construct dynamic JOIN and WHERE clauses for raw SQL
//             let joinClause = '';
//             let whereClauses = [];
//             const replacements = {};

//             // Add training filters
//             for (const key in trainingWhere) {
//                 whereClauses.push(`ts.\`${key}\` = :${key}`);
//                 replacements[key] = trainingWhere[key];
//             }

//             // If filtering by attendees, add the JOIN
//             if (Object.keys(attendeeWhere).length > 0) {
//                 joinClause = `
//                     INNER JOIN \`Attendances\` AS att ON ts.session_id = att.session_id
//                     INNER JOIN \`Beneficiaries\` AS ben ON att.beneficiary_id = ben.beneficiary_id
//                 `;
//                 for (const key in attendeeWhere) {
//                     whereClauses.push(`ben.\`${key}\` = :ben_${key}`);
//                     replacements[`ben_${key}`] = attendeeWhere[key];
//                 }
//             }

//             const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

//             // Step 1: Get total count with a reliable raw query
//             const countQuery = `
//                 SELECT COUNT(DISTINCT ts.session_id) as total
//                 FROM \`TrainingSessions\` AS ts
//                 ${joinClause}
//                 ${whereSql}
//             `;
//             const countResult = await sequelize.query(countQuery, { replacements, type: Sequelize.QueryTypes.SELECT });
            
//             // CORRECTED: Safely handle empty results from the raw query
//             totalCount = (countResult && countResult.length > 0) ? countResult[0].total : 0;

//             // Step 2: Get paginated IDs, then fetch full data
//             if (totalCount > 0) {
//                 const pagedIdQuery = `
//                     SELECT DISTINCT ts.session_id
//                     FROM \`TrainingSessions\` AS ts
//                     ${joinClause}
//                     ${whereSql}
//                     ORDER BY ts.\`${sort?.field || 'start_date'}\` ${sort?.direction || 'DESC'}
//                     LIMIT :limit OFFSET :offset
//                 `;
//                 replacements.limit = limit;
//                 replacements.offset = offset;

//                 const sessionIdsResult = await sequelize.query(pagedIdQuery, { replacements, type: Sequelize.QueryTypes.SELECT });
//                 const sessionIds = sessionIdsResult.map(item => item.session_id);

//                 if (sessionIds.length > 0) {
//                     // Step 3: Use the ORM to fetch the final, detailed data for the page
//                     const finalQueryOptions = {
//                         where: { session_id: { [Op.in]: sessionIds } },
//                         attributes: [
//                             ...fields,
//                             [Sequelize.literal(`(SELECT COUNT(DISTINCT beneficiary_id) FROM \`Attendances\` WHERE \`Attendances\`.\`session_id\` = \`TrainingSession\`.\`session_id\`)`), 'attendees_count']
//                         ],
//                         order: [[sort?.field || 'start_date', sort?.direction || 'DESC']],
//                         include: []
//                     };

//                     if (includeAttendees) {
//                         finalQueryOptions.include.push({
//                             model: Beneficiary,
//                             as: 'Attendees',
//                             attributes: attendeeFields,
//                             through: { attributes: [] },
//                         });
//                     }
//                     rows = await TrainingSession.findAll(finalQueryOptions);
//                 }
//             }
            
//             result = { count: totalCount, rows: rows };
//             break;
//         }

//         default:
//             return next(new AppError(`Invalid reportType "${reportType}".`, 400));
//     }

//     // --- SEND FINAL RESPONSE (UNCHANGED) ---
//     res.status(200).json({
//         status: 'success',
//         reportType,
//         total: result.count,
//         page,
//         limit,
//         totalPages: Math.ceil(result.count / limit),
//         results: result.rows.length,
//         data: {
//             report: result.rows,
//         },
//     });
// });
const { Op, Sequelize } = require('sequelize');
const sequelize = require('../config/connection'); // Import the main sequelize instance
const Beneficiary = require('../models/Beneficiary');
const Household = require('../models/Household');
const CommunityInstitution = require('../models/CommunityInstitution');
const TrainingSession = require('../models/TrainingSession');
const Attendance = require('../models/Attendance');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

// This controller now uses raw SQL for both 'beneficiary' and 'training' reports
// to ensure maximum compatibility and prevent ORM-specific errors.

// --- CORE REPORT GENERATION LOGIC ---
exports.generateReport = catchAsync(async (req, res, next) => {
    const { reportType, fields, filters, sort, pagination } = req.body;

    if (!reportType) {
        return next(new AppError('The "reportType" field is required.', 400));
    }
    if (!fields || !Array.isArray(fields) || fields.length === 0) {
        return next(new AppError('The "fields" array is required.', 400));
    }

    const page = parseInt(pagination?.page, 10) || 1;
    const limit = parseInt(pagination?.limit, 10) || 50;
    const offset = (page - 1) * limit;

    let result;

    try {
        switch (reportType) {
            // --- CASE 1: BENEFICIARY REPORT (REFACTORED TO USE RAW SQL) ---
            case 'beneficiary': {
                let rows = [];
                let totalCount = 0;

                // --- Build raw SQL WHERE clauses and JOINs for Beneficiary report ---
                let joinClause = '';
                let whereClauses = [];
                const replacements = {};

                // Handle Joins
                if (fields.some(f => f.startsWith('Household.'))) {
                    joinClause += ' LEFT JOIN `Households` AS hh ON ben.Household_ID = hh.Household_ID';
                }
                if (fields.some(f => f.startsWith('CommunityInstitution.'))) {
                    joinClause += ' LEFT JOIN `CommunityInstitutions` AS ci ON ben.ci_id = ci.ci_id';
                }
                
                // Handle Filters
                if (filters) {
                    if (filters.ageRange && Array.isArray(filters.ageRange) && filters.ageRange.length === 2) {
                        whereClauses.push(`ben.Age BETWEEN :ageStart AND :ageEnd`);
                        replacements.ageStart = filters.ageRange[0];
                        replacements.ageEnd = filters.ageRange[1];
                    }
                    if (filters.searchTerm && typeof filters.searchTerm === 'string') {
                        whereClauses.push(`(ben.beneficiary_id LIKE :searchTerm OR ben.name LIKE :searchTerm OR ben.phone_number LIKE :searchTerm)`);
                        replacements.searchTerm = `%${filters.searchTerm}%`;
                    }
                     // Handle simple equality filters
                    ['sex', 'Region', 'District', 'Community'].forEach(key => {
                        if (filters[key] && typeof filters[key] === 'string' && filters[key].toLowerCase() !== 'all') {
                            whereClauses.push(`ben.\`${key}\` = :${key}`);
                            replacements[key] = filters[key];
                        }
                    });
                }
                
                const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

                // Step 1: Get total count with a robust raw query
                const countQuery = `SELECT COUNT(DISTINCT ben.beneficiary_id) as total FROM \`Beneficiaries\` AS ben ${joinClause} ${whereSql}`;
                const countResult = await sequelize.query(countQuery, { replacements, type: Sequelize.QueryTypes.SELECT });
                totalCount = (countResult && countResult[0]) ? countResult[0].total : 0;
                
                // Step 2: Fetch paginated data if any records exist
                if (totalCount > 0) {
                    const validSortFields = ['beneficiary_id', 'name', 'Age', 'sex', 'Region', 'District', 'Community'];
                    const sortField = validSortFields.includes(sort?.field) ? sort.field : 'name';
                    const sortDirection = (sort?.direction || 'ASC').toUpperCase() === 'ASC' ? 'ASC' : 'ASC';

                    // Define available fields for each table
                    const beneficiaryFields = [
                        'beneficiary_id', 'name', 'Age', 'sex', 'Region', 'District', 'Community', 'Operational_area',
                        'phone_number', 'email_address', 'Household_ID', 'agric', 'nutrition', 'Land_holding',
                        'type_of_farmer', 'health_facility', 'ci_id', 'qr_code_path', 'Gh_Card_Number',
                        'createdAt', 'updatedAt'
                    ];
                    const householdFields = ['Household_ID', 'Name_of_Household_head', 'Region', 'District', 'Community'];
                    const ciFields = ['ci_id', 'Name', 'Region', 'District', 'Community', 'Operational_area'];

                    // Process and validate fields
                    let selectFields = [];
                    
                    fields.forEach(field => {
                        const cleanField = field.trim();
                        
                        if (cleanField.includes('.')) {
                            // Handle dotted notation (e.g., "Household.Name_of_Household_head")
                            const [table, column] = cleanField.split('.');
                            if (table === 'Household' && householdFields.includes(column)) {
                                selectFields.push(`hh.\`${column}\` AS \`Household_${column}\``);
                            } else if (table === 'CommunityInstitution' && ciFields.includes(column)) {
                                selectFields.push(`ci.\`${column}\` AS \`CI_${column}\``);
                            } else if (table === 'Beneficiary' && beneficiaryFields.includes(column)) {
                                selectFields.push(`ben.\`${column}\``);
                            }
                        } else {
                            // Handle simple field names (e.g., "name", "age", "sex")
                            if (beneficiaryFields.includes(cleanField)) {
                                selectFields.push(`ben.\`${cleanField}\``);
                            }
                            // Also check household fields with simple names
                            else if (householdFields.includes(cleanField)) {
                                selectFields.push(`hh.\`${cleanField}\` AS \`Household_${cleanField}\``);
                            }
                            // Also check CI fields with simple names  
                            else if (ciFields.includes(cleanField)) {
                                selectFields.push(`ci.\`${cleanField}\` AS \`CI_${cleanField}\``);
                            }
                        }
                    });

                    // If no valid fields found, default to basic beneficiary info
                    if (selectFields.length === 0) {
                        selectFields = ['ben.beneficiary_id', 'ben.name', 'ben.Age', 'ben.sex'];
                    }

                    const dataQuery = `
                        SELECT ${selectFields.join(', ')}
                        FROM \`Beneficiaries\` AS ben ${joinClause} ${whereSql}
                        ORDER BY ben.\`${sortField}\` ${sortDirection}
                        LIMIT :limit OFFSET :offset
                    `;
                    replacements.limit = limit;
                    replacements.offset = offset;

                    rows = await sequelize.query(dataQuery, { replacements, type: Sequelize.QueryTypes.SELECT });
                }

                result = { count: totalCount, rows: rows };
                break;
            }

            // --- CASE 2: TRAINING REPORT (DEFINITIVE RAW SQL IMPLEMENTATION) ---
            case 'training': {
                const { includeAttendees = false, attendeeFilters = {}, attendeeFields = ['beneficiary_id', 'name', 'sex'] } = req.body;
                let rows = [];
                let totalCount = 0;

                // --- Build raw SQL WHERE clauses directly from filters ---
                let joinClause = '';
                let whereClauses = [];
                const replacements = {};

                if (filters) {
                    if (filters.dateRange && Array.isArray(filters.dateRange) && filters.dateRange.length === 2) {
                        whereClauses.push(`ts.training_date BETWEEN :startDate AND :endDate`);
                        replacements.startDate = new Date(filters.dateRange[0]);
                        replacements.endDate = new Date(filters.dateRange[1]);
                    } else if (filters.dateFrom) {
                        whereClauses.push(`ts.training_date >= :dateFrom`);
                        replacements.dateFrom = new Date(filters.dateFrom);
                    } else if (filters.dateTo) {
                        whereClauses.push(`ts.training_date <= :dateTo`);
                        replacements.dateTo = new Date(filters.dateTo);
                    }
                    ['Region', 'District', 'Community', 'Operational_area', 'module_name', 'trainer_name'].forEach(key => {
                        if(filters[key] && typeof filters[key] === 'string' && filters[key].toLowerCase() !== 'all') {
                            whereClauses.push(`ts.\`${key}\` = :${key}`);
                            replacements[key] = filters[key];
                        }
                    });
                }

                if (attendeeFilters && Object.keys(attendeeFilters).length > 0) {
                    joinClause = `
                        INNER JOIN \`Attendance\` AS att ON ts.training_session_id = att.training_session_id
                        INNER JOIN \`Beneficiaries\` AS ben ON att.beneficiary_id = ben.beneficiary_id
                    `;
                    ['sex', 'Region', 'District', 'Community'].forEach(key => {
                        if(attendeeFilters[key] && typeof attendeeFilters[key] === 'string' && attendeeFilters[key].toLowerCase() !== 'all') {
                            whereClauses.push(`ben.\`${key}\` = :ben_${key}`);
                            replacements[`ben_${key}`] = attendeeFilters[key];
                        }
                    });
                }

                const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
                
                const validSortFields = ['training_session_id', 'training_date', 'module_name', 'training_topic', 'trainer_name', 'Region', 'District', 'Community', 'Operational_area'];
                const sortField = validSortFields.includes(sort?.field) ? sort.field : 'training_date';
                const sortDirection = (sort?.direction || 'DESC').toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

                // Step 1: Fetch ALL sorted, distinct IDs matching the filter.
                const allIdsQuery = `
                    SELECT DISTINCT ts.training_session_id, ts.\`${sortField}\`
                    FROM \`Training_Sessions\` AS ts ${joinClause} ${whereSql}
                    ORDER BY ts.\`${sortField}\` ${sortDirection}
                `;
                const allSessionIdsResult = await sequelize.query(allIdsQuery, { replacements, type: Sequelize.QueryTypes.SELECT });

                // Step 2: Get total count and paginate the IDs in the application layer.
                totalCount = allSessionIdsResult.length;
                const paginatedSessionIds = allSessionIdsResult.slice(offset, offset + limit).map(item => item.training_session_id);

                if (paginatedSessionIds.length > 0) {
                    // Step 3: Fetch main session data for the paginated IDs
                    const modelAttributes = Object.keys(TrainingSession.getAttributes());
                    const validFields = fields.filter(f => modelAttributes.includes(f));
                    
                    if (!validFields.includes('training_session_id')) {
                        validFields.push('training_session_id');
                    }
                    const sessionFields = validFields.map(f => `ts.\`${f}\``).join(', ');

                    const sessionDataQuery = `
                        SELECT ${sessionFields}, 
                               (SELECT COUNT(DISTINCT beneficiary_id) FROM \`Attendance\` WHERE \`Attendance\`.\`training_session_id\` = ts.training_session_id) as attendees_count
                        FROM \`Training_Sessions\` as ts
                        WHERE ts.training_session_id IN (:sessionIds)
                        ORDER BY ts.\`${sortField}\` ${sortDirection}
                    `;
                    rows = await sequelize.query(sessionDataQuery, { replacements: { sessionIds: paginatedSessionIds }, type: Sequelize.QueryTypes.SELECT });

                    // Step 4: Fetch and assemble attendee data if requested
                    if (includeAttendees) {
                        const validAttendeeFields = ['beneficiary_id', 'name', 'Age', 'sex', 'Region', 'District', 'Community', 'phone_number'];
                        const filteredAttendeeFields = attendeeFields.filter(f => validAttendeeFields.includes(f));
                        let attendees = [];

                        if (filteredAttendeeFields.length > 0) {
                            const attendeeFieldsSelection = filteredAttendeeFields.map(f => `ben.\`${f}\``).join(', ');
                            const attendeeDataQuery = `
                                SELECT att.training_session_id, ${attendeeFieldsSelection}
                                FROM \`Attendance\` as att
                                INNER JOIN \`Beneficiaries\` as ben ON att.beneficiary_id = ben.beneficiary_id
                                WHERE att.training_session_id IN (:sessionIds)
                            `;
                            attendees = await sequelize.query(attendeeDataQuery, { replacements: { sessionIds: paginatedSessionIds }, type: Sequelize.QueryTypes.SELECT });
                        }

                        const attendeeMap = new Map();
                        attendees.forEach(att => {
                            if (!attendeeMap.has(att.training_session_id)) {
                                attendeeMap.set(att.training_session_id, []);
                            }
                            attendeeMap.get(att.training_session_id).push(att);
                        });

                        rows.forEach(row => {
                            row.Attendees = attendeeMap.get(row.training_session_id) || [];
                        });
                    }
                }
                
                result = { count: totalCount, rows: rows };
                break;
            }

            default:
                return next(new AppError(`Invalid reportType "${reportType}".`, 400));
        }
    } catch (error) {
        console.error('---------- DATABASE QUERY FAILED ----------');
        console.error('Error Message:', error.message);
        if (error.sql) {
            console.error('SQL:', error.sql);
            console.error('Parameters:', error.parameters);
        }
        console.error('-----------------------------------------');
        return next(new AppError('A database error occurred while fetching report data.', 500));
    }


    // --- SEND FINAL RESPONSE ---
    res.status(200).json({
        status: 'success',
        reportType,
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
        results: result.rows.length,
        data: {
            report: result.rows,
        },
    });
});
