const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const User = require('./User');

const UserProfile = sequelize.define('UserProfile', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  user_identificacion: {
    type: DataTypes.STRING,
    allowNull: false
  },
  profile_picture: {
    type: DataTypes.STRING,
    allowNull: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true
  },
    bio: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  full_name: {
    type: DataTypes.STRING,
    allowNull: true
  },
  age: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  year_experience: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  language_preference: {
    type: DataTypes.STRING,
    defaultValue: 'es'
  },
  notifications_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
});

User.hasOne(UserProfile, {
  foreignKey: 'user_identificacion',
  sourceKey: 'identificacion',
  onDelete: 'CASCADE'
});

UserProfile.belongsTo(User, {
  foreignKey: 'user_identificacion',
  targetKey: 'identificacion'
});

module.exports = UserProfile;