// 

// server/models/Household.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');

const Household = sequelize.define(
  'Household',
  {
    household_id: {
      type: DataTypes.STRING(255),
      primaryKey: true,
      allowNull: false,
    },
    Name_of_Household_head: {
      type: DataTypes.STRING(255),
      allowNull: true, // Made allowNull true, as per common data patterns
    },
    Sex: {
      type: DataTypes.ENUM('Male', 'Female'),
      allowNull: false,
    },
    Household_size: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    vc: {
       type: DataTypes.STRING(255),
      allowNull: true,
    },
    Popular_name_of_Household_head: {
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
    tableName: 'Households',
    timestamps: false, // Explicitly set to false
  }
);

module.exports = Household;