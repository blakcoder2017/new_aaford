const { DataTypes } = require('sequelize');
const sequelize = require('../config/connection');

const Beneficiary = sequelize.define(
  'Beneficiary',
  {
    beneficiary_id: {
      type: DataTypes.STRING(255), // Changed to STRING
      primaryKey: true,
      unique: true,
      allowNull: false,
      // Removed autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    sex: {
      type: DataTypes.ENUM('Male', 'Female'),
      allowNull: false,
    },
    Age: {
      type: DataTypes.STRING(50), // Changed to STRING to allow for age ranges or specific formats
      allowNull: false,
    },
    Region: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    District: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    community: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    Gh_Card_Number: {
      type: DataTypes.STRING(50),
     
    },
    phone_number: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    email_address: {
      type: DataTypes.STRING(255),
      allowNull: true,
  
    },
    household_id: {
      type: DataTypes.STRING(255), // Changed to STRING to match Household PK
      allowNull: false,
      references: {
        model: 'Households',
        key: 'household_id',
      },
    },
    category: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    Land_holding: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    type_of_farmer: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    health_facility:{
      type: DataTypes.STRING(250),
      allowNull: true
    },
    ci_id: {
      type: DataTypes.STRING(255), // Changed to STRING to match CommunityInstitution PK
      allowNull: true,
      references: {
        model: 'Community_Institutions',
        key: 'ci_id',
      },
    },
    qr_code_path: {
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
    tableName: 'Beneficiaries',
    timestamps: false,
  }
);

module.exports = Beneficiary;