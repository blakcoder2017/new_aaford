const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');

const TrainingSession = sequelize.define(
  'TrainingSession',
  {
    training_session_id: {
      type: DataTypes.STRING(255), // Changed to STRING
      primaryKey: true,
      allowNull: false,
    },
    training_date: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    module_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    training_topic: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    trainer_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    trainer_contact: {
        type: DataTypes.STRING(255),
        allowNull: true,
    },
    Region: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    District: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    Operational_area: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    Community: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'Training_Sessions',
    timestamps: false,

  }
);

module.exports = TrainingSession;
