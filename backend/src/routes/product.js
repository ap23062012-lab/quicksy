const express = require("express");
const Product = require("../models/Product");
const User = require("../models/User");
const { Op } = require("sequelize");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
const sellerInclude = [{ model: User, attributes: ["id", "name", "shopName", "email", "role"] }];

router.get("/", async (req, res) => {
  try {
    const products = await Product.findAll({ include: sellerInclude });
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/search", async (req, res) => {
  try {
    const query = req.query.query || "";
    const products = await Product.findAll({
      where: {
        [Op.or]: [
          { name: { [Op.like]: `%${query}%` } },
          { description: { [Op.like]: `%${query}%` } },
          { category: { [Op.like]: `%${query}%` } },
        ],
      },
      include: sellerInclude,
    });
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/my-products", authMiddleware, async (req, res) => {
  try {
    const products = await Product.findAll({ where: { UserId: req.user.id } });
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, { include: sellerInclude });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, description, price, mrpPrice, category, image, stock, exchangeAvailable } = req.body;

    if (req.user.role !== "seller") {
      return res.status(403).json({ message: "Only sellers can add products" });
    }
    if (!name || name.trim() === "") return res.status(400).json({ message: "Product name is required." });

    const incoming = mrpPrice !== undefined ? Number(mrpPrice) : Number(price);
    if (!Number.isFinite(incoming) || incoming < 0) {
      return res.status(400).json({ message: "MRP/price cannot be negative." });
    }
    if (stock === undefined || Number(stock) < 0) {
      return res.status(400).json({ message: "Stock cannot be negative." });
    }

    const product = await Product.create({
      name,
      description,
      price: incoming,
      mrpPrice: incoming,
      sellingPrice: incoming,
      category,
      image,
      stock: Number(stock),
      exchangeAvailable,
      UserId: req.user.id,
    });

    res.status(201).json(product);
  } catch (error) {
    console.error("PRODUCT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (product.UserId !== req.user.id) return res.status(403).json({ message: "Unauthorized" });

    const { name, description, price, mrpPrice, image, category, stock, exchangeAvailable } = req.body;

    const incomingPrice =
      mrpPrice !== undefined ? Number(mrpPrice) :
      price !== undefined ? Number(price) :
      undefined;

    if (incomingPrice !== undefined && (!Number.isFinite(incomingPrice) || incomingPrice < 0)) {
      return res.status(400).json({ message: "MRP/price cannot be negative." });
    }
    if (stock !== undefined && Number(stock) < 0) {
      return res.status(400).json({ message: "Stock cannot be negative." });
    }

    const base = incomingPrice !== undefined ? incomingPrice : Number(product.mrpPrice ?? product.price);

    await product.update({
      name: name || product.name,
      description: description || product.description,
      price: base,
      mrpPrice: base,
      sellingPrice: base,
      image: image || product.image,
      category: category || product.category,
      stock: stock !== undefined ? Number(stock) : product.stock,
      exchangeAvailable: exchangeAvailable !== undefined ? exchangeAvailable : product.exchangeAvailable,
    });

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (product.UserId !== req.user.id) return res.status(403).json({ message: "Unauthorized" });

    await product.destroy();
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;