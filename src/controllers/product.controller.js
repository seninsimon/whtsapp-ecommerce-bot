const Product = require("../models/Product");
const {
  createMetaProduct,
  updateMetaProduct,
  deleteMetaProduct,
} = require("../services/metaCatalog.service");

// ===============================
// CREATE PRODUCT + SYNC
// ===============================
const createProduct = async (req, res) => {
  try {
    const { name, price, category, inStock } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: "Image is required" });
    }

    // Convert string "true"/"false" to boolean
    const stockStatus =
      inStock === "true" || inStock === true ? true : false;

    const imageUrl = `${req.protocol}://${req.get(
      "host"
    )}/uploads/${req.file.filename}`;

    const product = await Product.create({
      name,
      price: Number(price),
      category,
      inStock: stockStatus,
      image: imageUrl,
    });

    // 🔥 Sync to Meta
    try {
      const metaData = await createMetaProduct(product);
      product.metaProductId = metaData.metaProductId;
      product.retailerId = metaData.retailerId;
      await product.save();
    } catch (metaError) {
      console.error("Meta Sync Failed:", metaError.response?.data || metaError.message);
      // Product still saved locally even if meta fails
    }

    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ===============================
// UPDATE PRODUCT + SYNC
// ===============================
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const { name, price, category, inStock } = req.body;

    if (name) product.name = name;
    if (price) product.price = Number(price);
    if (category) product.category = category;

    if (inStock !== undefined) {
      product.inStock =
        inStock === "true" || inStock === true ? true : false;
    }

    // 🔥 If new image uploaded
    if (req.file) {
      const imageUrl = `${req.protocol}://${req.get(
        "host"
      )}/uploads/${req.file.filename}`;
      product.image = imageUrl;
    }

    await product.save();

    // 🔥 Sync update to Meta
    if (product.metaProductId) {
      try {
        await updateMetaProduct(product.metaProductId, product);
      } catch (metaError) {
        console.error("Meta Update Failed:", metaError.response?.data || metaError.message);
      }
    }

    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ===============================
// DELETE PRODUCT + SYNC
// ===============================
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // 🔥 Remove from Meta first
    if (product.metaProductId) {
      try {
        await deleteMetaProduct(product.metaProductId);
      } catch (metaError) {
        console.error("Meta Delete Failed:", metaError.response?.data || metaError.message);
      }
    }

    await product.deleteOne();

    res.json({ message: "Product deleted & removed from catalog" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ===============================
// BULK INSERT (No Sync)
// ===============================
const bulkInsertProducts = async (req, res) => {
  try {
    const products = await Product.insertMany(req.body);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ===============================
// GET ALL PRODUCTS
// ===============================
const getProducts = async (req, res) => {
  const products = await Product.find().populate("category");
  res.json(products);
};

module.exports = {
  createProduct,
  bulkInsertProducts,
  getProducts,
  updateProduct,
  deleteProduct,
};