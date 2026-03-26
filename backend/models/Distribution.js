const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');

const Distribution = sequelize.define('Distribution', {
      id: { // Changed from 'id' to 'participant_id' and type to STRING
        type: DataTypes.STRING(255), // Set appropriate string length
        primaryKey: true,
        allowNull: false,
        unique: true,
    },
    ben_id: { type:DataTypes.STRING(225), allowNull: false},
     name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    region: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    district: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    community: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    ci: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
      sex: {
      type: DataTypes.ENUM('Male', 'Female'),
      allowNull: false,
    },
     phone_number: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
      items: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    qty: {
        type: DataTypes.INTEGER(10),
        allowNull: false
    },
    date: {
        type: DataTypes.DATE,
    },
       module: {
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
    tableName: 'Distribution',
    timestamps: false
}
);

module.exports = Distribution;