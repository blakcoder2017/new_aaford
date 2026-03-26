console.log('DEBUG: Attempting to load Attendance model file.');

const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');

const Attendance = sequelize.define(
  'Attendance',
  {
    attendance_id: {
      type: DataTypes.INTEGER, // Retained as INTEGER, autoIncremented
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    beneficiary_id: {
      type: DataTypes.STRING(255), // Changed to STRING to match Beneficiary PK
      allowNull: false,
      references: {
        model: 'Beneficiaries',
        key: 'beneficiary_id',
      },
    },
    training_session_id: {
      type: DataTypes.STRING(255), // Changed to STRING to match TrainingSession PK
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
  },
  {
    tableName: 'Attendance',
    timestamps: false,

  }
);

module.exports = Attendance;
