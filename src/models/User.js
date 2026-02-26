const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  phone: { type: String, unique: true },
  name: String,
  address: {
    type: String,
    default: ""
  }
});

module.exports = mongoose.model("User", userSchema);