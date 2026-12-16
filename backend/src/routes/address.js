const express = require("express");
const Address = require("../models/Address");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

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

router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      fullName, phone,
      wing, flat, society,
      city, state, pincode,
      house, area,
    } = req.body;

    if (!fullName || !phone || !wing || !flat || !society) {
      return res.status(400).json({
        message: "Full name, Wing/Block, Flat/House No., Society Name and 10-digit mobile are required.",
      });
    }

    if (!/^\d{10}$/.test(String(phone))) {
      return res.status(400).json({ message: "Phone must be 10 digits" });
    }

    const address = await Address.create({
      fullName,
      phone: String(phone),
      wing: String(wing).trim(),
      flat: String(flat).trim(),
      society: String(society).trim(),
      house: house || `${wing}-${flat}`,
      area: area || society,
      city: city || "",
      state: state || "",
      pincode: pincode ? String(pincode) : "",
      UserId: req.user.id,
    });

    return res.status(201).json(address);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to save address" });
  }
});

module.exports = router;