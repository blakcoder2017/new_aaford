const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');

const Household = sequelize.define(
  'Household',
  {
    household_id: {
      type: DataTypes.STRING(255), // Changed to STRING
      primaryKey: true,
      allowNull: false,
      // Removed autoIncrement: true
    },
    Name_of_Household_head: {
      type: DataTypes.STRING(255),
    },
    Sex: {
      type: DataTypes.ENUM('Male', 'Female'),
      allowNull: false,
    },
    Household_size: {
      type: DataTypes.INTEGER,
      allowNull: false,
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
    timestamps: false,
  }
);

module.exports = Household;
