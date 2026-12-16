const express = require("express");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const URGENT_FEE = 15; // change to 20 if you want ₹20

const toPlain = (order) => (order.toJSON ? order.toJSON() : order);

function sanitizeCustomerOrder(order) {
  const plain = toPlain(order);
  if (plain.status !== "Shipped") {
    plain.helperName = null;
    plain.helperPhone = null;
    if (Array.isArray(plain.products)) {
      plain.products = plain.products.map((p) => ({
        ...p,
        helperName: null,
        helperPhone: null,
      }));
    }
  }
  return plain;
}

router.get("/", authMiddleware, async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { UserId: req.user.id },
      order: [["createdAt", "DESC"]],
    });
    res.json(orders.map(sanitizeCustomerOrder));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/seller-orders", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "seller") {
      return res.status(403).json({ message: "Only sellers can access this" });
    }

    const allOrders = await Order.findAll({ order: [["createdAt", "DESC"]] });
    const sellerOrders = allOrders.filter((order) => {
      const plain = toPlain(order);
      return (plain.products || []).some(
        (product) => Number(product.sellerId) === Number(req.user.id)
      );
    });

    res.json(sellerOrders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id/cancel", authMiddleware, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.UserId !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    if (order.status !== "Pending") {
      return res.status(400).json({ message: "Only pending orders can be cancelled" });
    }

    const products = Array.isArray(order.products) ? order.products : [];
    for (const item of products) {
      const product = await Product.findByPk(item.id);
      if (product) {
        product.stock = Number(product.stock) + Number(item.quantity);
        product.sold = Math.max(0, Number(product.sold || 0) - Number(item.quantity));
        await product.save();
      }
    }

    order.status = "Cancelled";
    await order.save();

    res.json({ message: "Order cancelled successfully", order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id/helper", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "seller") {
      return res.status(403).json({ message: "Only sellers can update helper" });
    }

    const { helperName, helperPhone } = req.body;
    if (!helperName || !/^\d{10}$/.test(String(helperPhone))) {
      return res.status(400).json({ message: "Helper name and 10-digit phone are required" });
    }

    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    const plain = toPlain(order);
    const products = Array.isArray(plain.products) ? plain.products : [];

    const hasMyProduct = products.some(
      (p) => Number(p.sellerId) === Number(req.user.id)
    );
    if (!hasMyProduct) return res.status(403).json({ message: "Unauthorized" });

    const updatedProducts = products.map((p) =>
      Number(p.sellerId) === Number(req.user.id)
        ? { ...p, helperName: String(helperName).trim(), helperPhone: String(helperPhone) }
        : p
    );

    order.set("products", updatedProducts);
    order.changed("products", true);

    const allMine = updatedProducts.every(
      (p) => Number(p.sellerId) === Number(req.user.id)
    );
    if (allMine) {
      order.helperName = String(helperName).trim();
      order.helperPhone = String(helperPhone);
    }

    await order.save();
    res.json({
      message: "Helper updated for this order",
      helperName,
      helperPhone: String(helperPhone),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id/status", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "seller") {
      return res.status(403).json({ message: "Only sellers can update status" });
    }

    const { status } = req.body;
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.status === "Cancelled") {
      return res.status(400).json({ message: "Cancelled orders cannot be updated." });
    }

    const allowed =
      (order.status === "Pending" && status === "Shipped") ||
      (order.status === "Shipped" && status === "Delivered");

    if (!allowed) {
      return res.status(400).json({ message: "Invalid status update." });
    }

    if (status === "Shipped") {
      const seller = await User.findByPk(req.user.id);
      const plain = toPlain(order);
      const products = Array.isArray(plain.products) ? plain.products : [];

      let missingHelper = false;
      const updatedProducts = products.map((p) => {
        if (Number(p.sellerId) !== Number(req.user.id)) return p;

        const hName = p.helperName || seller?.helperName;
        const hPhone = p.helperPhone || seller?.helperPhone;

        if (!hName || !/^\d{10}$/.test(String(hPhone || ""))) {
          missingHelper = true;
          return p;
        }
        return { ...p, helperName: hName, helperPhone: String(hPhone) };
      });

      if (missingHelper) {
        return res.status(400).json({
          message: "Please set delivery helper name and 10-digit phone before shipping.",
        });
      }

      order.set("products", updatedProducts);
      order.changed("products", true);

      const allMine = updatedProducts.every(
        (p) => Number(p.sellerId) === Number(req.user.id)
      );
      if (allMine) {
        const first = updatedProducts.find(
          (p) => Number(p.sellerId) === Number(req.user.id)
        );
        order.helperName = first?.helperName || seller?.helperName || null;
        order.helperPhone = first?.helperPhone || seller?.helperPhone || null;
      }
    }

    order.status = status;
    await order.save();

    if (status === "Shipped" || status === "Delivered") {
      await Notification.create({
        UserId: order.UserId,
        message: `Your order #${order.id} has been ${status.toLowerCase()}!`,
        link: "/orders",
      });
    }

    res.json({ message: "Order status updated", order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      products: requestedProducts,
      shippingAddress,
      deliveryType = "BATCH",
      deliverySlot,
      paymentMethod = "Cash",
    } = req.body;

    if (!Array.isArray(requestedProducts) || requestedProducts.length === 0) {
      return res.status(400).json({ message: "Cart is empty." });
    }
    if (!shippingAddress) {
      return res.status(400).json({ message: "Shipping address is required." });
    }

    const wing = String(shippingAddress.wing || "").trim();
    const flat = String(shippingAddress.flat || "").trim();
    const society = String(shippingAddress.society || "").trim();
    const phone = String(shippingAddress.phone || "").trim();

    if (!wing || !flat) {
      return res.status(400).json({ message: "Wing/Block and Flat/House Number are required." });
    }
    if (!society) {
      return res.status(400).json({ message: "Society Name is required." });
    }
    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ message: "10-digit Customer Mobile is required." });
    }
    if (!shippingAddress.fullName) {
      return res.status(400).json({ message: "Full name is required." });
    }

    if (!["Cash", "UPI"].includes(paymentMethod)) {
      return res.status(400).json({ message: "Payment method must be Cash or UPI on Delivery." });
    }
    if (!["BATCH", "URGENT"].includes(deliveryType)) {
      return res.status(400).json({ message: "Invalid delivery type." });
    }
    if (deliveryType === "BATCH" && !deliverySlot) {
      return res.status(400).json({ message: "Please choose a batch delivery slot." });
    }

    const snapshots = [];
    const productUpdates = [];
    const actualSellerIds = new Set();
    let itemsTotal = 0;

    for (const item of requestedProducts) {
      const qty = Number(item.quantity);
      if (!qty || qty <= 0) {
        return res.status(400).json({ message: "Quantity must be at least 1." });
      }

      const product = await Product.findByPk(item.id);
      if (!product) {
        return res.status(404).json({ message: `${item.name || "Product"} not found.` });
      }
      if (Number(product.stock) < qty) {
        return res.status(400).json({
          message: `${product.name} has only ${product.stock} item(s) left in stock.`,
        });
      }

      const seller = await User.findByPk(product.UserId);
      const exactPrice = Number(product.mrpPrice ?? product.price);

      if (!Number.isFinite(exactPrice) || exactPrice < 0) {
        return res.status(400).json({ message: "Invalid product MRP." });
      }

      product.price = exactPrice;
      product.mrpPrice = exactPrice;
      product.sellingPrice = exactPrice;

      itemsTotal += exactPrice * qty;
      if (product.UserId) actualSellerIds.add(Number(product.UserId));

      snapshots.push({
        id: product.id,
        name: product.name,
        price: exactPrice,
        quantity: qty,
        sellerId: product.UserId,
        sellerName: seller?.name || null,
        shopName: seller?.shopName || seller?.name || "Quicksy Seller",
        exchangeAvailable: product.exchangeAvailable,
        stock: Number(product.stock) - qty,
        image: product.image || product.imageUrl,
        helperName: seller?.helperName || null,
        helperPhone: seller?.helperPhone || null,
      });

      productUpdates.push({ product, qty });
    }

    // ✅ URGENT: free when itemsTotal >= 100, else ₹15
    const deliveryCharge =
      deliveryType === "URGENT" && itemsTotal < 100 ? URGENT_FEE : 0;
    const totalAmount = itemsTotal + deliveryCharge;

    for (const { product, qty } of productUpdates) {
      product.stock = Number(product.stock) - qty;
      product.sold = Number(product.sold || 0) + qty;
      await product.save();
    }

    const shipping = {
      fullName: shippingAddress.fullName,
      phone,
      wing,
      flat,
      society,
      house: shippingAddress.house || `${wing}-${flat}`,
      area: shippingAddress.area || society,
      city: shippingAddress.city || "",
      state: shippingAddress.state || "",
      pincode: shippingAddress.pincode || "",
    };

    const first = snapshots[0];

    const order = await Order.create({
      products: snapshots,
      shippingAddress: shipping,
      itemsTotal,
      deliveryCharge,
      totalAmount,
      deliveryType,
      deliverySlot:
        deliveryType === "URGENT"
          ? deliverySlot || "Urgent Direct (15–30 mins)"
          : deliverySlot,
      paymentMethod,
      UserId: req.user.id,
      helperName: first?.helperName || null,
      helperPhone: first?.helperPhone || null,
    });

    for (const sellerId of actualSellerIds) {
      try {
        await Notification.create({
          UserId: sellerId,
          message: `New order #${order.id} received.`,
          link: "/seller",
        });
      } catch (_) {}
    }

    res.status(201).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to place order" });
  }
});

module.exports = router;