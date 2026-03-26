const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');


const Location = sequelize.define(
    'Location',
    {
        location_id: {
            type: DataTypes.STRING,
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
    },
   {
     tableName: 'Location',
    timestamps: false
   }
);

module.exports = Location;