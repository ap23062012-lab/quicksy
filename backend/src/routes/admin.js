const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Notification = require("../models/Notification");

const router = express.Router();

router.use(authMiddleware);
router.use(adminMiddleware);

// USERS
router.get("/users", async (req, res) => {
  try {
    const users = await User.findAll({ attributes: { exclude: ["password"] } });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// PRODUCTS
router.get("/products", async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [{ model: User, attributes: ["id", "name", "shopName", "email"] }],
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/products/:id", async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    await product.destroy();
    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// ORDERS
router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.findAll({ order: [["createdAt", "DESC"]] });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// SELLER VERIFICATION REQUESTS
router.get("/sellers/pending", async (req, res) => {
  try {
    const sellers = await User.findAll({
      where: { role: "seller", verificationStatus: "PENDING" },
      attributes: { exclude: ["password", "resetPasswordToken", "resetPasswordExpire"] },
      order: [["createdAt", "DESC"]],
    });
    res.json(sellers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/sellers/all", async (req, res) => {
  try {
    const sellers = await User.findAll({
      where: { role: "seller" },
      attributes: { exclude: ["password", "resetPasswordToken", "resetPasswordExpire"] },
      order: [["createdAt", "DESC"]],
    });
    res.json(sellers);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/sellers/:id/approve", async (req, res) => {
  try {
    const seller = await User.findByPk(req.params.id);
    if (!seller || seller.role !== "seller") {
      return res.status(404).json({ message: "Seller not found" });
    }
    seller.verificationStatus = "APPROVED";
    await seller.save();

    await Notification.create({
      UserId: seller.id,
      message: "Your shop has been approved! You can now log in and add products.",
      link: "/login",
    });

    res.json({ message: "Seller approved", seller });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/sellers/:id/reject", async (req, res) => {
  try {
    const seller = await User.findByPk(req.params.id);
    if (!seller || seller.role !== "seller") {
      return res.status(404).json({ message: "Seller not found" });
    }
    seller.verificationStatus = "REJECTED";
    await seller.save();

    await Notification.create({
      UserId: seller.id,
      message: "Your shop application was rejected. Please contact support.",
      link: "/login",
    });

    res.json({ message: "Seller rejected", seller });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;