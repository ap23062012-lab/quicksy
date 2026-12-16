const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { Op } = require("sequelize");
const sendEmail = require("../utils/sendEmail");
const User = require("../models/User");

const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

// SIGNUP
router.post("/signup", async (req, res) => {
  try {
    const {
      name, email, password, role,
      shopName, shopPhone, shopCategory, shopAddress,
      gpsLat, gpsLng, panNumber, gstin,
      shopFrontPhoto, shopLicenseImage,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    const requestedRole = role === "seller" ? "seller" : "customer";
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    if (requestedRole === "seller") {
      if (!shopName || !shopPhone || !shopAddress || !shopFrontPhoto || !panNumber) {
        return res.status(400).json({
          message: "Seller application requires shopName, shopPhone, shopAddress, PAN and shop front photo.",
        });
      }
      if (!/^\d{10}$/.test(String(shopPhone))) {
        return res.status(400).json({ message: "Shop phone must be 10 digits" });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: requestedRole,
      shopName: requestedRole === "seller" ? shopName : null,
      shopPhone: requestedRole === "seller" ? String(shopPhone) : null,
      shopCategory: requestedRole === "seller" ? shopCategory : null,
      shopAddress: requestedRole === "seller" ? shopAddress : null,
      gpsLat: gpsLat || null,
      gpsLng: gpsLng || null,
      panNumber: requestedRole === "seller" ? panNumber : null,
      gstin: requestedRole === "seller" ? gstin || null : null,
      shopFrontPhoto: requestedRole === "seller" ? shopFrontPhoto : null,
      shopLicenseImage: requestedRole === "seller" ? shopLicenseImage || null : null,
      verificationStatus: requestedRole === "seller" ? "PENDING" : "APPROVED",
    });

    return res.status(201).json({
      message:
        requestedRole === "seller"
          ? "Seller application submitted. You can log in after Admin approval."
          : "Account created successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        verificationStatus: user.verificationStatus,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

    if (user.role === "seller" && user.verificationStatus !== "APPROVED") {
      return res.status(403).json({
        message:
          user.verificationStatus === "REJECTED"
            ? "Your shop application was rejected. Please contact support."
            : "Your shop verification is under review. You cannot log in until Admin approves your account.",
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
        shopName: user.shopName,
        helperName: user.helperName,
        helperPhone: user.helperPhone,
        verificationStatus: user.verificationStatus,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

// FORGOT PASSWORD
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: "User not found" });

    const resetToken = crypto.randomBytes(20).toString("hex");
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = Date.now() + 3600000;
    await user.save();

    const resetUrl = `https://quicksy-ten.vercel.app/reset-password/${resetToken}`;
    const message = `You requested a password reset for QUICKSY.\n\nClick the link below to reset your password:\n\n${resetUrl}\n\nIf you did not request this, please ignore this email.`;

    await sendEmail(user.email, "QUICKSY Password Reset", message);
    return res.status(200).json({ message: "Email sent successfully" });
  } catch (error) {
    console.error("EMAIL ERROR:", error);
    return res.status(500).json({
      message:
        "Email service error. On Resend free tier, you can only send to the email you signed up with unless a custom domain is verified.",
    });
  }
});

// RESET PASSWORD
router.post("/reset-password/:token", async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const user = await User.findOne({
      where: {
        resetPasswordToken: req.params.token,
        resetPasswordExpire: { [Op.gt]: Date.now() },
      },
    });

    if (!user) return res.status(400).json({ message: "Invalid or expired token" });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;
    await user.save();

    return res.status(200).json({ message: "Password reset successful" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

// GET MY PROFILE
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: [
        "id", "name", "email", "profileImage", "role",
        "shopName", "shopPhone", "shopCategory", "shopAddress",
        "helperName", "helperPhone",
        "verificationStatus", "createdAt",
      ],
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.status(200).json(user);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

// UPDATE MY PROFILE
router.put("/profile", authMiddleware, async (req, res) => {
  try {
    const { name, profileImage } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.name = name || user.name;
    user.profileImage = profileImage || user.profileImage;
    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

// SELLER SAVE HELPER
router.put("/seller-helper", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "seller") {
      return res.status(403).json({ message: "Only sellers can update delivery helper" });
    }

    const { helperName, helperPhone } = req.body;
    if (!helperName || !/^\d{10}$/.test(String(helperPhone))) {
      return res.status(400).json({ message: "Helper name and 10-digit phone are required" });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.helperName = String(helperName).trim();
    user.helperPhone = String(helperPhone);
    await user.save();

    return res.json({
      message: "Helper saved successfully",
      helperName: user.helperName,
      helperPhone: user.helperPhone,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;