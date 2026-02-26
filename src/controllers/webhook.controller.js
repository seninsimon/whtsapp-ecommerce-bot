const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Category = require("../models/Category");
const User = require("../models/User");

const {
  sendTextMessage,
  sendButtonMessage,
  sendListMessage,
} = require("../services/whatspp.service");

const verifyWebhook = (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode && token === process.env.VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
};

const handleWebhook = async (req, res) => {
  res.sendStatus(200);

  try {
    const message = req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (!message) return;

    const phone = message.from;
    const text = message.text?.body?.trim();
    const lowerText = text?.toLowerCase();

    const buttonReply = message.interactive?.button_reply?.id;
    const listReply = message.interactive?.list_reply?.id;

    // =====================================================
    // ADDRESS INPUT HANDLER (when user types address)
    // =====================================================

    const user = await User.findOne({ phone });

    if (
      text &&
      lowerText !== "hi" &&
      !buttonReply &&
      !listReply &&
      (!user || !user.address || user.awaitingAddress)
    ) {
      await User.findOneAndUpdate(
        { phone },
        { address: text, awaitingAddress: false },
        { upsert: true, new: true }
      );

      return sendButtonMessage(
        phone,
        "✅ Address saved successfully.\nProceed to checkout?",
        [{ id: "checkout", title: "Checkout" }]
      );
    }

    // =====================================================
    // HI → SHOW CATEGORIES
    // =====================================================

    if (lowerText === "hi") {
      const categories = await Category.find();

      if (!categories.length) {
        return sendTextMessage(phone, "No categories available.");
      }

      const sections = [
        {
          title: "Available Categories",
          rows: categories.slice(0, 10).map((cat) => ({
            id: `cat_${cat._id}`,
            title: cat.name,
            description: "Tap to view products",
          })),
        },
      ];

      return sendListMessage(
        phone,
        "🛒 Welcome to Supermarket!\n\nSelect Category:",
        "View Categories",
        sections
      );
    }

    // =====================================================
    // CATEGORY SELECTED
    // =====================================================

    if (buttonReply?.startsWith("cat_") || listReply?.startsWith("cat_")) {
      const categoryId =
        buttonReply?.split("_")[1] || listReply?.split("_")[1];

      const products = await Product.find({
        category: categoryId,
        inStock: true,
      });

      if (!products.length) {
        return sendTextMessage(phone, "No products available.");
      }

      const sections = [
        {
          title: "Available Products",
          rows: products.slice(0, 10).map((p) => ({
            id: `prod_${p._id}`,
            title: p.name,
            description: `₹${p.price}`,
          })),
        },
      ];

      return sendListMessage(
        phone,
        "Select a product:",
        "View Products",
        sections
      );
    }

    // =====================================================
    // PRODUCT SELECTED
    // =====================================================

    if (listReply?.startsWith("prod_")) {
      const productId = listReply.split("_")[1];

      await Cart.findOneAndUpdate(
        { phone },
        { $push: { items: { product: productId, quantity: 1 } } },
        { upsert: true }
      );

      return sendButtonMessage(
        phone,
        "✅ Product added to cart.\n\nWhat next?",
        [
          { id: "add_more", title: "Add More" },
          { id: "checkout", title: "Checkout" },
        ]
      );
    }

    // =====================================================
    // ADD MORE
    // =====================================================

    if (buttonReply === "add_more") {
      const categories = await Category.find();

      const sections = [
        {
          title: "Available Categories",
          rows: categories.slice(0, 10).map((cat) => ({
            id: `cat_${cat._id}`,
            title: cat.name,
            description: "Tap to view products",
          })),
        },
      ];

      return sendListMessage(
        phone,
        "Select another category:",
        "View Categories",
        sections
      );
    }

    // =====================================================
    // CHECKOUT
    // =====================================================

    if (buttonReply === "checkout") {
      const cart = await Cart.findOne({ phone }).populate("items.product");

      if (!cart || !cart.items.length) {
        return sendTextMessage(phone, "Cart is empty.");
      }

      const user = await User.findOne({ phone });

      if (!user || !user.address) {
        await User.findOneAndUpdate(
          { phone },
          { awaitingAddress: true },
          { upsert: true }
        );

        return sendTextMessage(
          phone,
          "📍 Please enter your delivery address:"
        );
      }

      return sendButtonMessage(
        phone,
        `📍 Your saved address:\n${user.address}\n\nUse this address?`,
        [
          { id: "use_address", title: "Use This" },
          { id: "change_address", title: "Change Address" },
        ]
      );
    }

    // =====================================================
    // CHANGE ADDRESS
    // =====================================================

    if (buttonReply === "change_address") {
      await User.findOneAndUpdate(
        { phone },
        { awaitingAddress: true },
        { upsert: true }
      );

      return sendTextMessage(
        phone,
        "📍 Please enter your new delivery address:"
      );
    }

    // =====================================================
    // USE SAVED ADDRESS → FINAL ORDER
    // =====================================================

    if (buttonReply === "use_address") {
      const cart = await Cart.findOne({ phone }).populate("items.product");
      const user = await User.findOne({ phone });

      if (!cart || !cart.items.length) {
        return sendTextMessage(phone, "Cart is empty.");
      }

      let total = 0;
      let summary = "🛒 Your Cart:\n\n";

      cart.items.forEach((item) => {
        total += item.product.price * item.quantity;
        summary += `${item.product.name} - ₹${item.product.price} x ${item.quantity}\n`;
      });

      summary += `\n📍 Delivery Address:\n${user.address}`;
      summary += `\n\nTotal: ₹${total}`;

      await Order.create({
        phone,
        address: user.address,
        items: cart.items.map((item) => ({
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
        })),
        total,
      });

      await Cart.deleteOne({ phone });

      return sendTextMessage(
        phone,
        `${summary}\n\n💳 Pay via UPI:\nupi://pay?pa=yourupi@upi&pn=Shop&am=${total}&cu=INR`
      );
    }

  } catch (err) {
    console.error("Webhook Error:", err.response?.data || err.message);
  }
};

module.exports = {
  verifyWebhook,
  handleWebhook,
};