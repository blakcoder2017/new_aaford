// // server/models/Attendance.js
console.log('DEBUG: Attempting to load Attendance model file.');

const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');

const Attendance = sequelize.define(
  'Attendance',
  {
    attendance_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    beneficiary_id: {
      type: DataTypes.STRING(255),
      allowNull: false,
      references: {
        model: 'Beneficiaries',
        key: 'beneficiary_id',
      },
    },
    training_session_id: {
      type: DataTypes.STRING(255),
      allowNull: false,
      references: {
        model: 'Training_Sessions',
        key: 'training_session_id',
      },
    },
    attendance_status: {
      type: DataTypes.ENUM('Present', 'Absent', 'Excused'),
      allowNull: false,
      defaultValue: 'Present',
    },
    signature_thumbprint: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: { // Added for consistency and to resolve warning
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'Attendance',
    timestamps: false, // Explicitly set to false as you manage timestamps manually
  }
);

module.exports = Attendance;

