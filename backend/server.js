const app = require('./app');
let sequelize; // Declare sequelize with let so it can be assigned in try block
try {
  sequelize = require('./config/connection');
  console.log('Sequelize connection imported successfully.');
} catch (err) {
  console.error('Failed to import Sequelize connection:', err.message);
  process.exit(1); // Exit if connection fails
}

require('dotenv').config({ path: './config.env' });

let User, Beneficiary, Household, CommunityInstitution, TrainingSession, Attendance;

try {
  User = require('./models/User');
  console.log('User model loaded.');
  Beneficiary = require('./models/Beneficiary');
  console.log('Beneficiary model loaded.');
  Household = require('./models/Household');
  console.log('Household model loaded.');
  CommunityInstitution = require('./models/CommunityInstitution');
  console.log('CommunityInstitution model loaded.');
  TrainingSession = require('./models/TrainingSession');
  console.log('TrainingSession model loaded.');
  Attendance = require('./models/Attendance');
  console.log('Attendance model loaded.');
} catch (err) {
  console.error('Failed to load a Sequelize model:', err.message);
  console.error(err.stack); // Print full stack trace for model loading error
  process.exit(1);
}

const PORT = process.env.PORT || 5000;
let server; // Declare server outside try block to be accessible in unhandledRejection

(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Define associations after all models are imported
    // Ensure foreign key constraints are correctly set up
    if (Beneficiary && Household) Beneficiary.belongsTo(Household, { foreignKey: 'household_id' });
    if (Household && Beneficiary) Household.hasMany(Beneficiary, { foreignKey: 'household_id' });

    if (Beneficiary && CommunityInstitution) Beneficiary.belongsTo(CommunityInstitution, { foreignKey: 'ci_id' });
    if (CommunityInstitution && Beneficiary) CommunityInstitution.hasMany(Beneficiary, { foreignKey: 'ci_id' });

    if (Attendance && Beneficiary) Attendance.belongsTo(Beneficiary, { foreignKey: 'beneficiary_id' });
    if (Beneficiary && Attendance) Beneficiary.hasMany(Attendance, { foreignKey: 'beneficiary_id' });

    if (Attendance && TrainingSession) Attendance.belongsTo(TrainingSession, { foreignKey: 'training_session_id' });
    if (TrainingSession && Attendance) TrainingSession.hasMany(Attendance, { foreignKey: 'training_session_id' });

    // Temporarily use force: true to drop and recreate tables for a clean sync.
    // WARNING: This will DELETE ALL DATA in your database tables.
    // Change this back to { alter: true }{force:true} after successful schema creation.
    await sequelize.sync();

    server = app.listen(PORT, 'localhost', () => { // Listen on localhost for local development
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`🏠 Local access at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Startup error during database operations or server start:', err);
    console.error(err.stack);
    process.exit(1);
  }
})();

process.on('unhandledRejection', err => {
  console.log('UNHANDLED REJECTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  if (server) { // Check if server is defined before trying to close
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});
