const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');

const SystemSetting = sequelize.define(
  'SystemSetting',
  {
    setting_key: {
      type: DataTypes.STRING(255),
      primaryKey: true,
      allowNull: false,
    },
    setting_value: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'System_Settings',
    timestamps: false,
  }
);

module.exports = SystemSetting;
