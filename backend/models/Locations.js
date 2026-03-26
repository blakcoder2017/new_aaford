// 

// server/models/Locations.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');


const Location = sequelize.define(
    'Location',
    {
        location_id: {
            type: DataTypes.STRING(255), // Explicit length
            primaryKey: true,
            allowNull: false,
            unique: true
        },
        region: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        district: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        operational_area: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        community: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        created_at: { // Added for consistency with other models
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
        updated_at: { // Added for consistency with other models
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
    },
   {
     tableName: 'Location',
     timestamps: false // Explicitly set to false
   }
);

module.exports = Location;