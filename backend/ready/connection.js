const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

// process.on('uncaughtException', err => {
//   console.log('UNCAUGHT EXCEPTION! 💥 Shutting down...');
//   console.log(err.name, err.message);
//   process.exit(1);
// });

process.on('uncaughtException', err => {
  console.log('💥 UNCAUGHT EXCEPTION! Shutting down...');
  console.error('Name:', err.name);
  console.error('Message:', err.message);


  if (err.stack) {
    const stackLines = err.stack.split('\n');

    // Try to find your application's file first
    let relevantLine = stackLines.find(line => line.includes(__dirname));

    // Fallback to the first stack line that includes a file path
    if (!relevantLine) {
      relevantLine = stackLines.find(line => line.includes('.js'));
    }

    if (relevantLine) {
      const match = relevantLine.match(/\((.*):(\d+):(\d+)\)/) || relevantLine.match(/at (.*):(\d+):(\d+)/);
      if (match) {
        const [, filePath, line, column] = match;
        console.error(`📍 Error occurred in: ${filePath}`);
        console.error(`🔎 Line: ${line}, Column: ${column}`);
      } else {
        console.error('📍 Could not extract file location from stack line.');
        console.error(relevantLine);
      }
    } else {
      console.error('📍 No file path found in stack trace.');
    }
  } else {
    console.error('❗ No stack trace available.');
  }
  process.exit(1);
});

dotenv.config({ path: './config.env' }); // Load environment variables

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: 'localhost',   // DB_HOST
    port: 3306,          // DB_SERVER_PORT
    dialect: 'mysql',
    dialectOptions: {
      charset: 'utf8mb4', // Add or ensure this
      collate: 'utf8mb4_unicode_ci', // Add or ensure this
    },
    pool: { 
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    logging: false, // Set to true for debugging Sequelize queries
    timezone: '+00:00'
  }
);

sequelize.authenticate()
  .then(async () => {
    console.log('✅ Connected to DB');
    await sequelize.query("SET NAMES 'utf8mb4' COLLATE 'utf8mb4_unicode_ci'");
  })
  .catch(err => {
    console.error('❌ DB Connection Error:', err.message);
});

process.on('unhandledRejection', err => {
  console.log('UNHANDLED REJECTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});
module.exports = sequelize;