const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  phone: String,
  items: [
    {
      name: String,
      price: Number,
      quantity: Number,
      retailerId: String,
    },
  ],
  total: Number,
  status: {
    type: String,
    default: "Pending",
  },
});

module.exports = mongoose.model("Order", orderSchema);
