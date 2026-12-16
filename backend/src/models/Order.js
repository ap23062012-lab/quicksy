const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const User = require("./User");

const Order = sequelize.define("Order", {
  products: { type: DataTypes.JSON, allowNull: false },
  shippingAddress: { type: DataTypes.JSON, allowNull: true },

  totalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },

  itemsTotal: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  deliveryCharge: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  deliveryType: { type: DataTypes.STRING, defaultValue: "BATCH" },
  deliverySlot: { type: DataTypes.STRING, allowNull: true },
  paymentMethod: { type: DataTypes.STRING, defaultValue: "Cash" },

  status: {
    type: DataTypes.STRING,
    defaultValue: "Pending",
  },

  helperName: { type: DataTypes.STRING, allowNull: true },
  helperPhone: { type: DataTypes.STRING, allowNull: true },
});

User.hasMany(Order);
Order.belongsTo(User);

module.exports = Order;