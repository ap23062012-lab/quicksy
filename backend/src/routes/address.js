const express = require("express");
const Address = require("../models/Address");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET MY ADDRESSES ONLY
router.get("/", authMiddleware, async (req, res) => {
  try {
    const addresses = await Address.findAll({
      where: { UserId: req.user.id },
      order: [["createdAt", "DESC"]],
    });

    return res.json(addresses);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

// ADD ADDRESS FOR LOGGED-IN USER ONLY
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { fullName, phone, house, area, city, state, pincode } = req.body;

    if (!fullName || !phone || !house || !area || !city || !state || !pincode) {
      return res.status(400).json({ message: "All address fields are required" });
    }

    if (!/^\d{10}$/.test(String(phone))) {
      return res.status(400).json({ message: "Phone must be 10 digits" });
    }

    const address = await Address.create({
      fullName,
      phone: String(phone),
      house,
      area,
      city,
      state,
      pincode: String(pincode),
      UserId: req.user.id,
    });

    return res.status(201).json(address);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to save address" });
  }
});

module.exports = router;