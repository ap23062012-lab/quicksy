const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Address = sequelize.define("Address", {
  fullName: { type: DataTypes.STRING, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: false },

  wing: { type: DataTypes.STRING, allowNull: true },
  flat: { type: DataTypes.STRING, allowNull: true },
  society: { type: DataTypes.STRING, allowNull: true },

  house: { type: DataTypes.STRING, allowNull: true },
  area: { type: DataTypes.STRING, allowNull: true },

  city: { type: DataTypes.STRING, allowNull: true },
  state: { type: DataTypes.STRING, allowNull: true },
  pincode: { type: DataTypes.STRING, allowNull: true },

  UserId: { type: DataTypes.INTEGER, allowNull: false },
});

module.exports = Address;