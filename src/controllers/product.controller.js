const Product = require("../models/Product");
const Category = require("../models/Category");

// Add single product
const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Bulk insert
const bulkInsertProducts = async (req, res) => {
  try {
    const products = await Product.insertMany(req.body);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all
const getProducts = async (req, res) => {
  const products = await Product.find().populate("category");
  res.json(products);
};

module.exports = {
  createProduct,
  bulkInsertProducts,
  getProducts
};