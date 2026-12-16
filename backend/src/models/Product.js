const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Product = sequelize.define("Product", {
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },

  mrpPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  sellingPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: true },

  category: { type: DataTypes.STRING, allowNull: true },
  image: { type: DataTypes.TEXT, allowNull: true },
  stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  sold: { type: DataTypes.INTEGER, defaultValue: 0 },
  exchangeAvailable: { type: DataTypes.BOOLEAN, defaultValue: false },
  UserId: { type: DataTypes.INTEGER, allowNull: true },
});

module.exports = Product;