const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Category = require("../models/Category");

const {
  sendTextMessage,
  sendButtonMessage,
  sendListMessage
} = require("../services/whatspp.service");

// 🔹 VERIFY WEBHOOK
const verifyWebhook = (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode && token === process.env.VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
};

// 🔹 HANDLE MESSAGES
const handleWebhook = async (req, res) => {
  res.sendStatus(200); // respond immediately to Meta

  try {
    const message =
      req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

    if (!message) return;

    const phone = message.from;
    const text = message.text?.body?.toLowerCase();

    const buttonReply =
      message.interactive?.button_reply?.id;

    const listReply =
      message.interactive?.list_reply?.id;

    // =========================
    // 1️⃣ User says HI → Show Categories
    // =========================
    if (text === "hi") {
      const categories = await Category.find();

      if (!categories.length) {
        return sendTextMessage(phone, "No categories available.");
      }

      const buttons = categories.slice(0, 3).map(cat => ({
        id: `cat_${cat._id}`,
        title: cat.name
      }));

      return sendButtonMessage(
        phone,
        "🛒 Welcome to Supermarket!\n\nSelect Category:",
        buttons
      );
    }

    // =========================
    // 2️⃣ Category Selected
    // =========================
    if (buttonReply?.startsWith("cat_")) {
      const categoryId = buttonReply.split("_")[1];

      const products = await Product.find({
        category: categoryId,
        inStock: true
      });

      if (!products.length) {
        return sendTextMessage(phone, "No products available.");
      }

      const sections = [
        {
          title: "Available Products",
          rows: products.map(p => ({
            id: `prod_${p._id}`,
            title: p.name,
            description: `₹${p.price}`
          }))
        }
      ];

      return sendListMessage(
        phone,
        "Select a product:",
        sections
      );
    }

    // =========================
    // 3️⃣ Product Selected
    // =========================
    if (listReply?.startsWith("prod_")) {
      const productId = listReply.split("_")[1];

      await Cart.findOneAndUpdate(
        { phone },
        {
          $push: {
            items: { product: productId, quantity: 1 }
          }
        },
        { upsert: true }
      );

      return sendButtonMessage(
        phone,
        "✅ Product added to cart.\n\nWhat next?",
        [
          { id: "add_more", title: "Add More" },
          { id: "checkout", title: "Checkout" }
        ]
      );
    }

    // =========================
    // 4️⃣ Add More
    // =========================
    if (buttonReply === "add_more") {
      const categories = await Category.find();

      const buttons = categories.slice(0, 3).map(cat => ({
        id: `cat_${cat._id}`,
        title: cat.name
      }));

      return sendButtonMessage(
        phone,
        "Select another category:",
        buttons
      );
    }

    // =========================
    // 5️⃣ Checkout
    // =========================
    if (buttonReply === "checkout") {
      const cart = await Cart.findOne({ phone }).populate(
        "items.product"
      );

      if (!cart || !cart.items.length) {
        return sendTextMessage(phone, "Cart is empty.");
      }

      let total = 0;
      let summary = "🛒 Your Cart:\n\n";

      cart.items.forEach(item => {
        const price = item.product.price;
        const qty = item.quantity;
        total += price * qty;

        summary += `${item.product.name} - ₹${price}\n`;
      });

      summary += `\nTotal: ₹${total}`;

      await Order.create({
        phone,
        items: cart.items.map(item => ({
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity
        })),
        total
      });

      await Cart.deleteOne({ phone });

      return sendTextMessage(
        phone,
        `${summary}\n\n💳 Pay via UPI:\nupi://pay?pa=yourupi@upi&pn=Shop&am=${total}&cu=INR`
      );
    }
  } catch (err) {
    console.error("Webhook Error:", err);
  }
};

module.exports = {
  verifyWebhook,
  handleWebhook
};