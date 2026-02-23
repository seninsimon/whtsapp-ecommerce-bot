const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  image: String,
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category"
  },
  inStock: { type: Boolean, default: true },

  // 🔥 NEW FIELDS
  metaProductId: String,
  retailerId: String
});

module.exports = mongoose.model("Product", productSchema);