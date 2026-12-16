const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const User = sequelize.define("User", {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  profileImage: { type: DataTypes.TEXT, allowNull: true },
  role: {
    type: DataTypes.ENUM("customer", "seller", "admin"),
    defaultValue: "customer",
  },

  // Seller / Shop verification
  shopName: { type: DataTypes.STRING, allowNull: true },
  shopPhone: { type: DataTypes.STRING, allowNull: true },
  shopCategory: { type: DataTypes.STRING, allowNull: true },
  shopAddress: { type: DataTypes.TEXT, allowNull: true },
  gpsLat: { type: DataTypes.FLOAT, allowNull: true },
  gpsLng: { type: DataTypes.FLOAT, allowNull: true },
  panNumber: { type: DataTypes.STRING, allowNull: true },
  gstin: { type: DataTypes.STRING, allowNull: true },
  shopFrontPhoto: { type: DataTypes.TEXT, allowNull: true },
  shopLicenseImage: { type: DataTypes.TEXT, allowNull: true },
  verificationStatus: {
    type: DataTypes.ENUM("PENDING", "APPROVED", "REJECTED"),
    defaultValue: "APPROVED",
  },

  // Seller delivery helper
  helperName: { type: DataTypes.STRING, allowNull: true },
  helperPhone: { type: DataTypes.STRING, allowNull: true },

  resetPasswordToken: { type: DataTypes.STRING, allowNull: true },
  resetPasswordExpire: { type: DataTypes.DATE, allowNull: true },
});

module.exports = User;