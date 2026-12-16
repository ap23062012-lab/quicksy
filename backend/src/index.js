const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { sequelize, testConnection } = require("./config/database");

// ROUTES
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/product");
const cartRoutes = require("./routes/cart");
const addressRoutes = require("./routes/address");
const orderRoutes = require("./routes/order");
const wishlistRoutes = require("./routes/wishlist");
const reviewRoutes = require("./routes/review");
const returnRoutes = require("./routes/return");
const adminRoutes = require("./routes/admin");
const notificationRoutes = require("./routes/notification");
const feedbackRoutes = require("./routes/feedback");

// MODELS (required once so Sequelize registers them)
require("./models/Cart");
require("./models/Address");
require("./models/Order");
require("./models/Wishlist");
require("./models/Review");
require("./models/ReturnRequest");
require("./models/ExchangeRequest");
require("./models/Notification");

// Import models used for associations (ONLY ONCE)
const User = require("./models/User");
const Product = require("./models/Product");
const Feedback = require("./models/Feedback");

// ASSOCIATIONS
Feedback.belongsTo(User, { foreignKey: "UserId" });
User.hasMany(Feedback, { foreignKey: "UserId" });

Product.belongsTo(User, { foreignKey: "UserId" });
User.hasMany(Product, { foreignKey: "UserId" });

const app = express();

const PORT = process.env.PORT || 10000;

// MIDDLEWARE
app.use(cors());
app.use(express.json({ limit: "50mb" }));

// ROUTES
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/address", addressRoutes);
app.use("/api/v1/order", orderRoutes);
app.use("/api/v1/wishlist", wishlistRoutes);
app.use("/api/v1/reviews", reviewRoutes);
app.use("/api/v1/returns", returnRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/feedback", feedbackRoutes);

// HEALTH CHECK
app.get("/api/v1/health", (req, res) => {
  res.json({
    message: "QUICKSY Backend Running",
  });
});

// START SERVER
const startServer = async () => {
  try {
    await testConnection();

    await sequelize.sync({ alter: true });

    app.listen(PORT, () => {
      console.log(`✓ QUICKSY Backend running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/v1/health`);
    });
  } catch (error) {
    console.error("✗ Database initialization failed:", error.message);
  }
};

startServer();