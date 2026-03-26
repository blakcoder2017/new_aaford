// 
// server/models/CommunityInstitution.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');

const CommunityInstitution = sequelize.define(
  'Community_Institution',
  {
    ci_id: {
      type: DataTypes.STRING(255),
      primaryKey: true,
      unique: true,
      allowNull: false,
    },
    Name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    Type_of_CI: {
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
    Main_language: {
      type: DataTypes.STRING(255),
      allowNull: true,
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
    tableName: 'Community_Institutions',
    timestamps: false, // Explicitly set to false
  }
);

module.exports = CommunityInstitution;