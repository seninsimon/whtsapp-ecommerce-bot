const Category = require("../models/Category");

// ============================
// CREATE CATEGORY
// ============================
const createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Category name required" });
    }

    const category = await Category.create({ name });

    res.json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ============================
// GET ALL CATEGORIES
// ============================
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ============================
// GET SINGLE CATEGORY (Optional)
// ============================
const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }

    res.json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createCategory,
  getCategories,
  getCategoryById
};