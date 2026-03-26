const express = require('express');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path')
const hpp = require('hpp');
const compression = require('compression');



// --- 1. IMPORT MODELS INVOLVED IN THE ASSOCIATION ---
const Beneficiary = require('./models/Beneficiary');
const TrainingSession = require('./models/TrainingSession');
const Attendance = require('./models/Attendance'); // The 'through' table
const Household = require('./models/Household');
const CommunityInstitution = require('./models/CommunityInstitution');

// TrainingSession.js
TrainingSession.belongsToMany(Beneficiary, {
  through: 'Attendance',
  foreignKey: 'training_session_id',
  otherKey: 'beneficiary_id',
  as: 'Attendees',
});

// Beneficiary.js
Beneficiary.belongsToMany(TrainingSession, {
  through: 'Attendance',
  foreignKey: 'beneficiary_id',
  otherKey: 'training_session_id',
  as: 'Sessions',
});

// --- 2. ADDITIONAL ASSOCIATIONS FOR ADVANCED REPORTS ---
// Beneficiary belongs to Household
Beneficiary.belongsTo(Household, {
  foreignKey: 'household_id',
  targetKey: 'household_id',
  as: 'Household'
});

// Household has many Beneficiaries
Household.hasMany(Beneficiary, {
  foreignKey: 'household_id',
  sourceKey: 'household_id',
  as: 'Members'
});

// Beneficiary belongs to Community Institution (optional)
Beneficiary.belongsTo(CommunityInstitution, {
  foreignKey: 'ci_id',
  targetKey: 'ci_id',
  as: 'CommunityInstitution'
});

// Community Institution has many Beneficiaries
CommunityInstitution.hasMany(Beneficiary, {
  foreignKey: 'ci_id',
  sourceKey: 'ci_id',
  as: 'Members'
});

const AppError = require('./utils/AppError');
const globalErrorHandler = require('./controllers/errorController');
const userRoutes = require('./routes/userRoutes');
const etlRoutes = require('./routes/etlRoutes');
const beneficiaryRoutes = require('./routes/beneficiaryRoutes');
const communityInstitutionRoutes = require('./routes/ciRoutes');
const trainingInsightsRoutes = require('./routes/trainingInsightsRoutes'); // ADDED: Import training insights routes
const householdRoutes = require('./routes/houseHoldRoutes'); // ADDED: Import household routes
const backupRestoreRoutes = require('./routes/backupRestoreRoutes');
const locationRoutes = require('./routes/locationRoutes');
const OtherParticipantsRoutes = require('./routes/OtherParticipantsRoutes');
const trainingRoutes = require('./routes/trainingRoutes');
const reportRoutes = require('./routes/reportsRoutes');
const distributionRoutes = require('./routes/distributionRoutes');
const customReportRoutes = require('./routes/customReportRoutes');
const advancedReportsRoutes = require('./routes/advancedReportsRoutes');

const app = express();

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('combined'));
}

// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 100, // limit each IP to 100 requests per windowMs
//   message: {
//     status: 'fail',
//     message:'Too many requests from this IP, please try again after 15 minutes'},
//   standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
//   legacyHeaders: false, // Disable the `X-RateLimit-*` headers
// });

app.use(express.json());

app.use(helmet()); // Set security HTTP headers
app.use(cors({
  origin: [
  'http://localhost:9000',
  'http://localhost:5173',
  'http://localhost:8080',
  'http://localhost:8081',
  'http://localhost:8082', // ✅ fixed
  'http://192.168.0.73:8081',
  'http://172.20.10.10:8080'
],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], // Specify allowed methods
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(hpp());
app.use(compression());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(`${__dirname}/public`));
//app.use('/qrcode', express.static(path.join(__dirname, 'qrcodes')));

app.use(
  '/qrcode',
  express.static(path.join(__dirname, 'qrcodes'), {
    setHeaders: (res) => {
      res.setHeader('Access-Control-Allow-Origin', '*'); // Or specific origin like http://localhost:5173
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin'); // 🔥 This is the key fix
    },
  })
);

// Serve static QR code images from the 'qrcodes' folder with CORS headers

app.use('/backups', express.static(`${__dirname}/database_backups`));

app.use('/api/v1', userRoutes);
app.use('/api/v1/etl', etlRoutes);
app.use('/api/v1/beneficiaries', beneficiaryRoutes);
app.use('/api/v1/community-institutions', communityInstitutionRoutes);
app.use('/api/v1/training-insights', trainingInsightsRoutes);
app.use('/api/v1/households', householdRoutes); 
app.use('/api/v1/locations', locationRoutes);
app.use('/api/v1/other-participants', OtherParticipantsRoutes);
app.use('/api/v1/modules', trainingRoutes);
app.use('/api/v1/reports', reportRoutes); 
app.use('/api/v1/distribution', distributionRoutes);
app.use('/api/v1/sql-editor', customReportRoutes);
app.use('/api/v1/advanced-reports', advancedReportsRoutes);

app.use((req, res, next) => {
  console.log(`Incoming request: ${req.method} ${req.originalUrl}`);
  next();
});
app.use('/api/v1/database', backupRestoreRoutes); 

// Handle unhandled routes
app.all('*', (req, res, next) => {
 // next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
  next (res.status(404).json({
    status: 'fail',
    message: `Can't find ${req.originalUrl} on this server!`,
  }));
});

// Global error handling middleware
app.use(globalErrorHandler);

module.exports = app;
