// server/models/OtherParticipants.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');

const OtherParticipants = sequelize.define('Other_Participants', {
    participant_id: { // Changed from 'id' to 'participant_id' and type to STRING
        type: DataTypes.STRING(255), // Set appropriate string length
        primaryKey: true,
        allowNull: false,
        unique: true,
    },
    name: {
        type: DataTypes.STRING(255), // Specify length
        allowNull: false
    },
    sex: {
        type: DataTypes.ENUM('Male', 'Female'), // Use ENUM for fixed options
        allowNull: false
    },
    community: {
        type: DataTypes.STRING(255), // Specify length
        allowNull: false
    },
    organization: {
        type: DataTypes.STRING(255), // Specify length
    },
    position: {
        type: DataTypes.STRING(255), // Specify length
        allowNull: false
    },
    telephone: {
        type: DataTypes.STRING(20), // Use appropriate length for phone numbers
        allowNull: true, // Phone numbers can be optional
    },
    email: {
        type: DataTypes.STRING(255), // Specify length
        allowNull: true, // Emails can be optional or not always provided
        // Removed `validate: { isEmail: true }` for raw data ingestion; validation can be done in a service layer.
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW, // Sequelize will set this on creation
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW, // Sequelize will set this on creation/update
    },
}, {
    tableName: 'Other_Participants',
    timestamps: false, // Explicitly set to false as you manage timestamps manually
});

module.exports = OtherParticipants;