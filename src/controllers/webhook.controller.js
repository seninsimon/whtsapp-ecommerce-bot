const Product = require("../models/Product");
const Order = require("../models/Order");
const Category = require("../models/Category");

const {
  sendTextMessage,
  sendButtonMessage,
  sendListMessage,
  sendCatalogMessage,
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
    const message = req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

    if (!message) return;

    const phone = message.from;
    const text = message.text?.body?.toLowerCase();

    const buttonReply = message.interactive?.button_reply?.id;

    const listReply = message.interactive?.list_reply?.id;

    // =========================
    // 1️⃣ User says HI → Show Catalog Message
    // =========================
    if (text === "hi" || text === "hello") {
      return sendCatalogMessage(
        phone,
        "🛒 Welcome to our Supermarket!\n\nTap 'View catalog' below to browse our products and add them directly to your cart.",
      );
    }

    // =========================
    // 2️⃣ Handle Native Cart Order
    // =========================
    if (message.type === "order") {
      const orderData = message.order;
      const productItems = orderData.product_items;

      if (!productItems || !productItems.length) {
        return sendTextMessage(phone, "We received an empty order.");
      }

      let total = 0;
      let summary = "🛒 Order Received!\n\n";

      const savedItems = [];

      // Iterate through the cart items from WhatsApp natively
      for (const item of productItems) {
        // item maps to our product logic based on product_retailer_id
        const retailerId = item.product_retailer_id;
        const qty = parseInt(item.quantity, 10);
        const price = parseFloat(item.item_price); // Item price comes from FB catalog

        total += price * qty;

        // Find product by retailerId to get true Name from our DB if needed,
        // or just rely on retail info since WhatsApp sends it.
        // We'll look it up to populate the "name" accurately.
        const product = await Product.findOne({ retailerId });
        const name = product ? product.name : `Product ID: ${retailerId}`;

        summary += `${qty}x ${name} - ₹${price * qty}\n`;

        savedItems.push({
          name,
          price,
          quantity: qty,
          retailerId,
        });
      }

      summary += `\nTotal: ₹${total}`;

      // Create internal order
      await Order.create({
        phone,
        items: savedItems,
        total,
        status: "Pending",
      });

      return sendTextMessage(
        phone,
        `${summary}\n\n💳 Pay via UPI:\nupi://pay?pa=yourupi@upi&pn=Supermarket&am=${total}&cu=INR\n\nThank you for shopping!`,
      );
    }
  } catch (err) {
    console.error("Webhook Error:", err);
  }
};

module.exports = {
  verifyWebhook,
  handleWebhook,
};
