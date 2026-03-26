const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const xlsx = require('xlsx');
const { Op } = require('sequelize');
const crypto = require('crypto');

const Beneficiary = require('../models/Beneficiary');
const Household = require('../models/Household');
const CommunityInstitution = require('..//models/CommunityInstitution');
const TrainingSession = require('../models/TrainingSession');
const Attendance = require('../models/Attendance');
const Location = require('../models/Locations');
const OtherParticipants = require('../models/OtherParticipants');
const Distribution = require('../models/Distribution') 
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { runPythonETL } = require('../utils/etlProcessor');

// --- Helper Functions ---

/**
 * Checks if a value is a valid non-empty string.
 * @param {any} value
 * @returns {boolean}
 */
const isValidString = (value) => typeof value === 'string' && value.trim() !== '';

/**
 * Handles the lookup or creation of Household records.
 * Prioritizes finding by PK (household_id). If not found, attempts to find or create by name.
 * @param {string} householdIdentifier - The ID or name from incoming data.
 * @returns {Promise<string|null>} The actual household_id to use in the database, or null if identifier is invalid.
 */
const getOrCreateHouseholdId = async (householdIdentifier) => {
    if (!isValidString(householdIdentifier)) {
        return null;
    }

    let household = await Household.findByPk(householdIdentifier);
    if (household) {
        return household.household_id;
    }

    const [newHousehold] = await Household.findOrCreate({
        where: { Name_of_Household_head: String(householdIdentifier) },
        defaults: {
            household_id: householdIdentifier,
            Name_of_Household_head: String(householdIdentifier),
            Sex: 'Male', // Default values - consider making these configurable or inferred
            Household_size: 1,
            created_at: new Date(),
            updated_at: new Date(),
        },
    });
    return newHousehold.household_id;
};

/**
 * Handles the lookup or creation of Community Institution records.
 * Prioritizes finding by ci_id (PK). If not found, creates.
 * @param {string} ciIdentifier - The ID or name from incoming data.
 * @returns {Promise<string|null>} The actual ci_id to use in the database, or null if identifier is invalid.
 */
const getOrCreateCommunityInstitutionId = async (ciIdentifier) => {
    if (!isValidString(ciIdentifier)) {
        return null;
    }

    let communityInstitution = await CommunityInstitution.findByPk(ciIdentifier);
    if (communityInstitution) {
        return communityInstitution.ci_id;
    }

    const [newCommunityInstitution] = await CommunityInstitution.findOrCreate({
        where: { Name: String(ciIdentifier) },
        defaults: {
            ci_id: ciIdentifier,
            Name: String(ciIdentifier),
            Type_of_CI: 'General',
            Region: 'Unknown',
            District: 'Unknown',
            Community: 'Unknown',
            Main_language: 'English',
            created_at: new Date(),
            updated_at: new Date(),
        },
    });
    return newCommunityInstitution.ci_id;
};

/**
 * Parses a CSV file and returns its content as an array of objects.
 * @param {string} filePath Path to the CSV file.
 * @returns {Promise<Array>} Parsed CSV data.
 */
const parseCsvFile = (filePath) => {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => resolve(results))
            .on('error', (err) => reject(new AppError(`Error parsing CSV: ${err.message}`, 400)));
    });
};

/**
 * Parses an Excel file and returns data from specified sheets.
 * @param {string} filePath Path to the Excel file.
 * @returns {Promise<Object>} Parsed Excel data organized by entity type.
 */
const parseExcelFile = (filePath) => {
    try {
        const workbook = xlsx.readFile(filePath);
        console.log(`DEBUG (Node): In parseExcelFile - Sheets found: ${workbook.SheetNames.join(', ')}`);

        // Helper to get data from a sheet and log its count
        const getSheetData = (sheetName) => {
            const sheet = workbook.Sheets[sheetName];
            const data = sheet ? xlsx.utils.sheet_to_json(sheet) : [];
            console.log(`DEBUG (Node): From Excel '${sheetName}' sheet: ${data.length} records`);
            return data;
        };

        return {
            household_upload_data: getSheetData('Households'),
            community_institution_upload_data: getSheetData('CI'),
            beneficiary_upload_data: getSheetData('Beneficiaries'),
            other_participants_upload_data: getSheetData('Other_Participants'),
            locations_upload_data: getSheetData('Locations'),
            training_data: getSheetData('Trainings'),
            participant_data: getSheetData('Training_Attendance'),
            distribution_data: getSheetData('Distribution')
        };
    } catch (error) {
        throw new AppError(`Error parsing Excel file: ${error.message}. Check sheet names (Households, CI, Beneficiaries, Trainings, Training_Attendance, Other_Participants, Locations, Distribution) and file format.`, 400);
    }
};

/**
 * Generic function to upsert records into a Sequelize model.
 * @param {Model} Model - The Sequelize model (e.g., Household, Beneficiary).
 * @param {Array<Object>} records - Array of data objects to upsert.
 * @param {string} pkField - The primary key field name (e.g., 'household_id').
 * @param {Map} [koboIdMap] - Optional map to store original Kobo IDs to database IDs.
 * @param {string} [koboIdField] - Optional field name for original Kobo ID in the record.
 * @param {string} [fallbackIdField] - Optional field name for a fallback ID to map (e.g., 'Name' for CI).
 * @returns {Promise<Array<Object>>} Array of loaded/updated model instances.
 */
const upsertRecords = async (Model, records, pkField, koboIdMap = new Map(), koboIdField = 'original_kobo_id', fallbackIdField = null) => {
    const loadedInstances = [];
    for (const data of records) {
        // Ensure the primary key field exists and is valid before proceeding
        if (!data[pkField] || !isValidString(data[pkField])) {
            console.warn(`Skipping ${Model.name} record due to missing or invalid primary key (${pkField}): ${JSON.stringify(data)}`);
            continue;
        }

        let instance = await Model.findByPk(data[pkField]);

        if (instance) {
            instance = await instance.update(data);
        } else {
            instance = await Model.create(data);
        }
        loadedInstances.push(instance);

        if (koboIdMap) {
            // Map original Kobo ID to the database's actual PK
            if (koboIdField && data[koboIdField]) {
                koboIdMap.set(data[koboIdField], instance[pkField]);
            } else if (fallbackIdField && data[fallbackIdField]) {
                // For cases where Kobo ID might be implied from another field like 'Name'
                koboIdMap.set(data[fallbackIdField], instance[pkField]);
            }
        }
    }
    console.log(`Loaded/Updated ${loadedInstances.length} ${Model.name.toLowerCase()}s.`);
    return loadedInstances;
};

// --- Core ETL Pipeline Logic ---

/**
 * Core ETL pipeline logic: handles transformation and loading into DB.
 * @param {object} rawInputData Object containing raw data arrays for different entities.
 * @param {object} res Express response object (for sending final response)
 * @param {function} next Express middleware function (for error handling)
 * @param {object} metadata Optional metadata about the upload process
 */
exports.runETLPipelineLogic = async (rawInputData, res, next, metadata = {}) => {
    console.log('Sending raw data to Python ETL script for transformation...');
    console.log(`DEBUG (Node): Data sent to Python - Training: ${rawInputData.training_data.length}, Participants: ${rawInputData.participant_data.length}, Households: ${rawInputData.household_upload_data.length}, CIs: ${rawInputData.community_institution_upload_data.length}, Beneficiaries: ${rawInputData.beneficiary_upload_data.length}, Other Participants: ${rawInputData.other_participants_upload_data.length}, Locations: ${rawInputData.locations_upload_data.length}, Distribution:${rawInputData.distribution_data.length} `);

    const transformedOutput = await runPythonETL(rawInputData);

    if (transformedOutput.error) {
        return next(new AppError(`Python ETL Error: ${transformedOutput.error}`, 500));
    }

    // Validate that transformedOutput is an object with expected structure
    if (!transformedOutput || typeof transformedOutput !== 'object') {
        console.error('Python ETL returned invalid output:', transformedOutput);
        return next(new AppError('Python ETL returned invalid data structure', 500));
    }

    // Handle case where Python ETL returns an error message instead of data
    if (transformedOutput.message && transformedOutput.status === 'error') {
        console.error('Python ETL returned error:', transformedOutput.message);
        return next(new AppError(`Python ETL processing failed: ${transformedOutput.message}`, 500));
    }

    // Destructure with default empty arrays for safety
    const {
        training_sessions = [],
        beneficiaries = [],
        attendance_records = [],
        households = [],
        community_institutions = [],
        otherParticipants = [], 
        locations = [] ,
        distribution = []
    } = transformedOutput;

    // Validate that all expected arrays are actually arrays
    const expectedArrays = [
        { name: 'training_sessions', data: training_sessions },
        { name: 'beneficiaries', data: beneficiaries },
        { name: 'attendance_records', data: attendance_records },
        { name: 'households', data: households },
        { name: 'community_institutions', data: community_institutions },
        { name: 'otherParticipants', data: otherParticipants },
        { name: 'locations', data: locations },
        { name: 'distribution', data: distribution }
    ];

    for (const { name, data } of expectedArrays) {
        if (!Array.isArray(data)) {
            console.warn(`Python ETL returned non-array for ${name}:`, data);
            // Continue processing with empty array
        }
    }

    // Check if any data is available
    const totalRecords = training_sessions.length + beneficiaries.length + attendance_records.length + 
                        households.length + community_institutions.length + otherParticipants.length + 
                        locations.length + distribution.length;

    // Check if the file was completely empty or had only headers
    const hasAnyRawData = rawInputData.training_data.length > 0 || 
                         rawInputData.participant_data.length > 0 || 
                         rawInputData.household_upload_data.length > 0 || 
                         rawInputData.community_institution_upload_data.length > 0 || 
                         rawInputData.beneficiary_upload_data.length > 0 || 
                         rawInputData.other_participants_upload_data.length > 0 || 
                         rawInputData.locations_upload_data.length > 0 || 
                         rawInputData.distribution_data.length > 0;

    if (!hasAnyRawData) {
        console.log('Uploaded file appears to be completely empty or contains only headers.');
        return res.status(200).json({
            status: 'success',
            message: 'File processed successfully. File appears to be empty or contains only headers.',
            details: 'The uploaded file was processed but contained no data rows. This could be due to: 1) Completely empty file, 2) File with only headers and no data rows, 3) File with only empty rows.',
            data: {
                training_sessions: 0,
                beneficiaries: 0,
                attendance_records: 0,
                households: 0,
                community_institutions: 0,
                otherParticipants: 0,
                locations: 0,
                distribution: 0
            },
            metadata: {
                processingTime: Date.now() - metadata.startTime,
                fileSize: metadata.fileSize,
                fileName: metadata.fileName,
                sheetsProcessed: 8, // All expected sheets were checked
                totalRecordsFound: 0,
                fileStatus: 'empty_or_headers_only'
            }
        });
    }

    if (totalRecords === 0) {
        console.log('No data found in any sheets. This might be expected if the uploaded file contains no relevant data.');
        
        // Provide more detailed feedback about what was processed
        const processingDetails = {
            training_sessions: training_sessions.length,
            beneficiaries: beneficiaries.length,
            attendance_records: attendance_records.length,
            households: households.length,
            community_institutions: community_institutions.length,
            otherParticipants: otherParticipants.length,
            locations: locations.length,
            distribution: distribution.length
        };

        return res.status(200).json({
            status: 'success',
            message: 'File processed successfully. No data found in any sheets.',
            details: 'The uploaded file was processed but contained no valid data records. This could be due to: 1) Empty sheets, 2) Headers only (no data rows), 3) Invalid data format, or 4) Missing required fields in all records.',
            data: processingDetails,
            metadata: {
                processingTime: Date.now() - metadata.startTime,
                fileSize: metadata.fileSize,
                fileName: metadata.fileName,
                sheetsProcessed: Object.keys(processingDetails).length,
                totalRecordsFound: 0,
                fileStatus: 'processed_but_no_valid_data'
            }
        });
    }

    // Log detailed information about what was found
    console.log('=== ETL Processing Summary ===');
    console.log(`Training Sessions: ${training_sessions.length}`);
    console.log(`Beneficiaries: ${beneficiaries.length}`);
    console.log(`Attendance Records: ${attendance_records.length}`);
    console.log(`Households: ${households.length}`);
    console.log(`Community Institutions: ${community_institutions.length}`);
    console.log(`Other Participants: ${otherParticipants.length}`);
    console.log(`Locations: ${locations.length}`);
    console.log(`Distribution: ${distribution.length}`);
    console.log(`Total Records: ${totalRecords}`);
    console.log('=============================');

    try {
        const koboHouseholdIdMap = new Map();
        const koboCiIdMap = new Map();
        const koboBenIdToDbIdMap = new Map();
        const koboTrainingIdMap = new Map();

        // Step 3.1: Load Households
        const loadedHouseholds = await upsertRecords(Household, households, 'household_id', koboHouseholdIdMap, 'original_kobo_id', 'Name_of_Household_head');

        // Step 3.2: Load Community Institutions
        const loadedCommunityInstitutions = await upsertRecords(CommunityInstitution, community_institutions, 'ci_id', koboCiIdMap, 'original_kobo_id', 'Name');

        // Step 3.3: Load Beneficiaries
        const loadedBeneficiaries = [];
        for (const benData of beneficiaries) {
            console.log('Processing Beneficiary Data from Python:', JSON.stringify(benData));

            if (!benData.beneficiary_id || !isValidString(benData.beneficiary_id)) {
                console.warn(`Skipping beneficiary record due to missing or invalid beneficiary_id in Python output: ${JSON.stringify(benData)}`);
                continue;
            }

            const householdId = benData.household_id
                ? (koboHouseholdIdMap.get(benData.household_id) || await getOrCreateHouseholdId(benData.household_id))
                : null;

            const ciId = benData.ci_id
                ? (koboCiIdMap.get(benData.ci_id) || await getOrCreateCommunityInstitutionId(benData.ci_id))
                : null;

            let beneficiaryRecord = {
                beneficiary_id: benData.beneficiary_id,
                name: benData.name || `Beneficiary_${benData.beneficiary_id}`, // Provide default name if missing
                sex: benData.sex || 'Unknown',
                Age: benData.Age || '0',
                Region: benData.Region || 'Unknown',
                District: benData.District || 'Unknown',
                community: benData.community || 'Unknown',
                phone_number: benData.phone_number,
                email_address: benData.email_address,
                household_id: householdId,
                agric: benData.agric || 'Unknown',
                nutrition: benData.nutrition || 'Unknown',
                Land_holding: benData.Land_holding,
                type_of_farmer: benData.type_of_farmer,
                health_facility: benData.health_facility,
                ci_id: ciId,
                qr_code_path: benData.qr_code_path,
                created_at: benData.created_at,
                updated_at: benData.updated_at,
                Gh_Card_Number: benData.Gh_Card_Number || null,
            };

            // Validate required fields before creating/updating
            if (!beneficiaryRecord.beneficiary_id) {
                console.warn(`Skipping beneficiary record due to missing beneficiary_id: ${JSON.stringify(benData)}`);
                continue;
            }

            // Ensure required fields have valid values
            if (!beneficiaryRecord.name || beneficiaryRecord.name.trim() === '') {
                beneficiaryRecord.name = `Beneficiary_${beneficiaryRecord.beneficiary_id}`;
            }
            if (!beneficiaryRecord.sex || beneficiaryRecord.sex.trim() === '') {
                beneficiaryRecord.sex = 'Unknown';
            }
            if (!beneficiaryRecord.Age || beneficiaryRecord.Age.toString().trim() === '') {
                beneficiaryRecord.Age = '0';
            }
            if (!beneficiaryRecord.Region || beneficiaryRecord.Region.trim() === '') {
                beneficiaryRecord.Region = 'Unknown';
            }
            if (!beneficiaryRecord.District || beneficiaryRecord.District.trim() === '') {
                beneficiaryRecord.District = 'Unknown';
            }
            if (!beneficiaryRecord.community || beneficiaryRecord.community.trim() === '') {
                beneficiaryRecord.community = 'Unknown';
            }
            if (!beneficiaryRecord.agric || beneficiaryRecord.agric.trim() === '') {
                beneficiaryRecord.agric = 'Unknown';
            }
            if (!beneficiaryRecord.nutrition || beneficiaryRecord.nutrition.trim() === '') {
                beneficiaryRecord.nutrition = 'Unknown';
            }

            let existingBeneficiary = await Beneficiary.findByPk(beneficiaryRecord.beneficiary_id);
            let beneficiaryInstance;

            if (existingBeneficiary) {
                if (!beneficiaryRecord.Gh_Card_Number && existingBeneficiary.Gh_Card_Number) {
                    beneficiaryRecord.Gh_Card_Number = existingBeneficiary.Gh_Card_Number;
                }
                beneficiaryInstance = await existingBeneficiary.update(beneficiaryRecord);
            } else {
                if (!beneficiaryRecord.Gh_Card_Number) {
                    beneficiaryRecord.Gh_Card_Number = `GH-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
                }
                beneficiaryInstance = await Beneficiary.create(beneficiaryRecord);
            }
            loadedBeneficiaries.push(beneficiaryInstance);
            if (benData.original_kobo_ben_id) {
                koboBenIdToDbIdMap.set(benData.original_kobo_ben_id, beneficiaryInstance.beneficiary_id);
            }
        }
        console.log(`Loaded/Updated ${loadedBeneficiaries.length} beneficiaries.`);

        // Step 3.4: Load Training Sessions
        const loadedTrainingSessions = [];
        for (const sessionData of training_sessions) {
            console.log('Processing Training Session Data:', JSON.stringify(sessionData));
            if (!sessionData.training_session_id || !isValidString(sessionData.training_session_id)) {
                console.warn(`Skipping Training Session record due to missing or invalid primary key: ${JSON.stringify(sessionData)}`);
                continue;
            }

            // Ensure required fields have valid values
            const validatedSessionData = {
                ...sessionData,
                training_session_id: sessionData.training_session_id,
                training_date: sessionData.training_date || new Date(),
                module_name: sessionData.module_name || 'Unknown Module',
                training_topic: sessionData.training_topic || 'Unknown Topic',
                Region: sessionData.Region || 'Unknown',
                District: sessionData.District || 'Unknown',
                Community: sessionData.Community || 'Unknown',
                facilitator: sessionData.facilitator || 'Unknown',
                training_venue: sessionData.training_venue || 'Unknown',
                training_duration: sessionData.training_duration || 'Unknown',
                number_of_participants: sessionData.number_of_participants || 0,
                created_at: sessionData.created_at || new Date(),
                updated_at: sessionData.updated_at || new Date()
            };

            let existingSession = await TrainingSession.findByPk(validatedSessionData.training_session_id);

            // Fallback lookup if not found by PK
            if (!existingSession) {
                existingSession = await TrainingSession.findOne({
                    where: {
                        training_date: validatedSessionData.training_date,
                        module_name: validatedSessionData.module_name,
                        training_topic: validatedSessionData.training_topic,
                        Region: validatedSessionData.Region,
                        District: validatedSessionData.District,
                        Community: validatedSessionData.Community
                    }
                });
            }

            let sessionInstance;
            if (existingSession) {
                sessionInstance = await existingSession.update(validatedSessionData);
            } else {
                sessionInstance = await TrainingSession.create(validatedSessionData);
            }
            loadedTrainingSessions.push(sessionInstance);
            if (sessionData.original_kobo_id) {
                koboTrainingIdMap.set(sessionData.original_kobo_id, sessionInstance.training_session_id);
            }
        }
        console.log(`Loaded/Updated ${loadedTrainingSessions.length} training sessions.`);

        // Step 3.5: Load Attendance
        const loadedAttendanceRecords = [];
        for (const attendanceData of attendance_records) {
            console.log('Processing Attendance Data:', JSON.stringify(attendanceData));

            const beneficiaryId = koboBenIdToDbIdMap.get(attendanceData.original_kobo_ben_id);
            const trainingSessionId = koboTrainingIdMap.get(attendanceData.original_kobo_training_id);

            if (!beneficiaryId || !trainingSessionId) {
                console.warn(`Skipping attendance record due to missing beneficiary or training session ID mapping: Original Ben ID ${attendanceData.original_kobo_ben_id}, Original Training ID ${attendanceData.original_kobo_training_id}`);
                continue;
            }

            // Ensure required fields have valid values
            const validatedAttendanceData = {
                beneficiary_id: beneficiaryId,
                training_session_id: trainingSessionId,
                attendance_status: attendanceData.attendance_status || 'Present',
                signature_thumbprint: attendanceData.signature_thumbprint || null,
                created_at: attendanceData.created_at || new Date(),
                updated_at: attendanceData.updated_at || new Date()
            };

            const [attendance] = await Attendance.findOrCreate({
                where: {
                    beneficiary_id: beneficiaryId,
                    training_session_id: trainingSessionId
                },
                defaults: validatedAttendanceData
            });
            loadedAttendanceRecords.push(attendance);
        }
        console.log(`Loaded/Updated ${loadedAttendanceRecords.length} attendance records.`);

        // Step 3.6 Load Other Participants
        // Corrected pkField to 'participant_id' as per the refactored model
        const loadedOtherParticipants = await upsertRecords(OtherParticipants, otherParticipants, 'participant_id');

        // Step 3.7: Load Locations
        const loadedLocations = await upsertRecords(Location, locations, 'location_id');
        const loadedDistribution = await upsertRecords(Distribution, distribution, 'id');

        // Calculate processing time if metadata is available
        const processingTime = metadata.startTime ? Date.now() - metadata.startTime : null;
        
        console.log(`ETL Pipeline completed successfully. Processing time: ${processingTime ? Math.round(processingTime / 1000) : 'unknown'}s`);

        // Create a comprehensive summary
        const summary = {
            totalInputRecords: metadata.totalRecords || 0,
            totalProcessedRecords: loadedHouseholds.length + loadedCommunityInstitutions.length + 
                                  loadedBeneficiaries.length + loadedTrainingSessions.length + 
                                  loadedAttendanceRecords.length + loadedOtherParticipants.length + 
                                  loadedLocations.length + loadedDistribution.length,
            processingDetails: {
                households: { input: households.length, processed: loadedHouseholds.length },
                communityInstitutions: { input: community_institutions.length, processed: loadedCommunityInstitutions.length },
                beneficiaries: { input: beneficiaries.length, processed: loadedBeneficiaries.length },
                trainingSessions: { input: training_sessions.length, processed: loadedTrainingSessions.length },
                attendanceRecords: { input: attendance_records.length, processed: loadedAttendanceRecords.length },
                otherParticipants: { input: otherParticipants.length, processed: loadedOtherParticipants.length },
                locations: { input: locations.length, processed: loadedLocations.length },
                distributions: { input: distribution.length, processed: loadedDistribution.length }
            }
        };

        res.status(200).json({
            status: 'success',
            message: 'ETL pipeline executed successfully from uploaded file.',
            summary: summary,
            metadata: {
                fileName: metadata.fileName || 'unknown',
                fileSize: metadata.fileSize || 0,
                fileSizeFormatted: metadata.fileSize ? `${Math.round(metadata.fileSize / 1024)} KB` : 'unknown',
                totalInputRecords: metadata.totalRecords || 0,
                inputRecordCounts: metadata.recordCounts || {},
                processingTimeMs: processingTime,
                processingTimeFormatted: processingTime ? `${Math.round(processingTime / 1000)}s` : 'unknown',
                processedAt: new Date().toISOString(),
                uploadedBy: metadata.uploadedBy || 'unknown'
            },
            results: {
                households: loadedHouseholds.length,
                communityInstitutions: loadedCommunityInstitutions.length,
                beneficiaries: loadedBeneficiaries.length,
                trainingSessions: loadedTrainingSessions.length,
                attendanceRecords: loadedAttendanceRecords.length,
                otherParticipants: loadedOtherParticipants.length,
                locations: loadedLocations.length,
                distributions: loadedDistribution.length,
                totalProcessed: loadedHouseholds.length + loadedCommunityInstitutions.length + 
                              loadedBeneficiaries.length + loadedTrainingSessions.length + 
                              loadedAttendanceRecords.length + loadedOtherParticipants.length + 
                              loadedLocations.length + loadedDistribution.length
            },
            data: {
                trainingSessions: loadedTrainingSessions.map(s => ({
                    id: s.training_session_id,
                    date: s.training_date,
                    module: s.module_name,
                    topic: s.training_topic
                })),
                beneficiaries: loadedBeneficiaries.map(b => ({
                    id: b.beneficiary_id,
                    name: b.name,
                    phone: b.phone_number
                })),
                attendanceRecords: loadedAttendanceRecords.map(a => ({
                    id: a.attendance_id,
                    benId: a.beneficiary_id,
                    sessionId: a.training_session_id
                })),
                households: loadedHouseholds.map(h => ({
                    id: h.household_id,
                    name: h.Name_of_Household_head
                })),
                communityInstitutions: loadedCommunityInstitutions.map(ci => ({
                    id: ci.ci_id,
                    name: ci.Name
                })),
                otherParticipants: loadedOtherParticipants.map(op => ({
                    id: op.participant_id,
                    name: op.name,
                    phone: op.telephone, // Use 'telephone' as per model and image
                    organization: op.organization
                })),
                locations: loadedLocations.map(loc => ({
                    id: loc.location_id,
                    name: loc.community, // Typically 'community' is used as a name for locations
                    region: loc.region,
                    district: loc.district,
                    community: loc.community
                })),
                distributions: loadedDistribution.map(dis => ({
                    id: dis.id,
                    name: dis.name,
                    region: dis.region,
                    district: dis.district,
                    community: dis.community
                }))
            },
        });
    } catch (dbError) {
        console.error('Database loading error during ETL:', dbError);
        if (!res.headersSent) {
            next(new AppError(`Failed to load data into the database: ${dbError.message}`, 500));
        } else {
            console.error("Response headers already sent, cannot send new error response. Error: ", dbError.message);
        }
    }
};

/**
 * Controller for unified file upload endpoint.
 * Accepts a single file (Excel or CSV) and routes to ETL logic.
 */
exports.uploadDataAndRunETL = catchAsync(async (req, res, next) => {
    const file = req.file;

    if (!file) {
        return next(new AppError('No file uploaded. Please provide an Excel file or a CSV file.', 400));
    }

    // Enhanced file validation
    const filePath = file.path;
    const fileMimeType = file.mimetype;
    const dataType = req.body.dataType;
    const fileSize = file.size;
    const originalName = file.originalname;

    // File size validation (50MB limit)
    const maxFileSize = 50 * 1024 * 1024; // 50MB
    if (fileSize > maxFileSize) {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        return next(new AppError(`File size too large. Maximum allowed size is 50MB. Your file is ${Math.round(fileSize / (1024 * 1024))}MB.`, 400));
    }

    // File extension validation
    const allowedExtensions = ['.xlsx', '.xls', '.csv'];
    const fileExtension = path.extname(originalName).toLowerCase();
    if (!allowedExtensions.includes(fileExtension)) {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        return next(new AppError(`Invalid file extension. Allowed extensions: ${allowedExtensions.join(', ')}`, 400));
    }

    // MIME type validation
    const allowedMimeTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
        'text/csv',
        'application/csv'
    ];
    if (!allowedMimeTypes.includes(fileMimeType)) {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        return next(new AppError('Invalid file type. Please upload a valid Excel or CSV file.', 400));
    }

    console.log(`Processing file: ${originalName} (${Math.round(fileSize / 1024)}KB, ${fileMimeType})`);

    let rawInputData = {
        training_data: [],
        participant_data: [],
        household_upload_data: [],
        community_institution_upload_data: [],
        beneficiary_upload_data: [],
        other_participants_upload_data: [],
        locations_upload_data: []
    };

    try {
        if (fileMimeType.includes('spreadsheetml') || fileMimeType.includes('excel')) {
            rawInputData = parseExcelFile(filePath);
            console.log(`Parsed data from Excel: Training(${rawInputData.training_data.length}), Participants(${rawInputData.participant_data.length}), Households(${rawInputData.household_upload_data.length}), CIs(${rawInputData.community_institution_upload_data.length}), Beneficiaries(${rawInputData.beneficiary_upload_data.length}), Other Participants(${rawInputData.other_participants_upload_data.length}), Locations(${rawInputData.locations_upload_data.length}).`);
        } else if (fileMimeType === 'text/csv') {
            if (!dataType) {
                return next(new AppError('For CSV uploads, "dataType" field is required (e.g., "beneficiaries", "households", "trainingSessions", "participants", "communityInstitutions", "otherParticipants", "locations").', 400));
            }

            const csvData = await parseCsvFile(filePath);
            switch (dataType) {
                case 'beneficiaries':
                    rawInputData.beneficiary_upload_data = csvData;
                    break;
                case 'households':
                    rawInputData.household_upload_data = csvData;
                    break;
                case 'communityInstitutions':
                    rawInputData.community_institution_upload_data = csvData;
                    break;
                case 'trainingSessions':
                    rawInputData.training_data = csvData;
                    break;
                case 'participants':
                    rawInputData.participant_data = csvData;
                    break;
                case 'otherParticipants':
                    rawInputData.other_participants_upload_data = csvData;
                    break;
                case 'locations':
                    rawInputData.locations_upload_data = csvData;
                    break;
                case 'distribution':
                    rawInputData.distribution_data = csvData;
                    break;
                default:
                    return next(new AppError(`Unsupported dataType: "${dataType}" for CSV upload.`, 400));
            }
            console.log(`Parsed ${csvData.length} records from "${file.originalname}" CSV as "${dataType}".`);
        } else {
            return next(new AppError('Unsupported file type. Please upload an Excel (.xlsx/.xls) or CSV (.csv) file.', 400));
        }

        // Enhanced data validation
        const totalRecords = Object.values(rawInputData).reduce((sum, arr) => sum + arr.length, 0);
        if (totalRecords === 0) {
            return next(new AppError("Uploaded file contained no valid data. Please check the file format and try again.", 400));
        }

        // Log detailed record counts
        const recordCounts = {
            training: rawInputData.training_data.length,
            participants: rawInputData.participant_data.length,
            households: rawInputData.household_upload_data.length,
            communityInstitutions: rawInputData.community_institution_upload_data.length,
            beneficiaries: rawInputData.beneficiary_upload_data.length,
            otherParticipants: rawInputData.other_participants_upload_data.length,
            locations: rawInputData.locations_upload_data.length,
            distribution: rawInputData.distribution_data?.length || 0
        };

        console.log(`Successfully parsed ${totalRecords} total records:`, recordCounts);

        // Add processing start time for progress tracking
        const startTime = Date.now();
        console.log(`Starting ETL pipeline for ${originalName} at ${new Date().toISOString()}`);

        // Enhance the ETL pipeline call with metadata
        await exports.runETLPipelineLogic(rawInputData, res, next, {
            fileName: originalName,
            fileSize: fileSize,
            recordCounts: recordCounts,
            totalRecords: totalRecords,
            startTime: startTime,
            uploadedBy: req.user?.id || 'unknown'
        });

    } catch (error) {
        console.error(`ETL Error for file ${originalName}:`, error.message);
        
        // Enhanced error response
        if (error.message.includes('ENOENT')) {
            return next(new AppError('File not found or corrupted during processing.', 400));
        } else if (error.message.includes('Invalid')) {
            return next(new AppError(`File validation error: ${error.message}`, 400));
        } else if (error.message.includes('timeout')) {
            return next(new AppError('File processing timed out. Please try with a smaller file.', 408));
        } else {
            return next(new AppError(`File processing failed: ${error.message}`, 500));
        }
    } finally {
        // Enhanced cleanup
        if (file && fs.existsSync(filePath)) {
            try {
                fs.unlinkSync(filePath);
                console.log(`Cleaned up temporary file: ${filePath}`);
            } catch (cleanupError) {
                console.error(`Failed to cleanup file ${filePath}:`, cleanupError.message);
            }
        }
    }
});