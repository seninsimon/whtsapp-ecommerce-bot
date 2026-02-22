const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  image: String,
  retailerId: { type: String },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
  },
  inStock: { type: Boolean, default: true },
});

module.exports = mongoose.model("Product", productSchema);
