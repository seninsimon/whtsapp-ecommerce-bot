const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload.middleware"); // ✅ IMPORT THIS

const {
  createProduct,
  bulkInsertProducts,
  getProducts,
  updateProduct,
  deleteProduct,
} = require("../controllers/product.controller");

// CREATE (with image upload)
router.post("/", upload.single("image"), createProduct);

// BULK INSERT (no image)
router.post("/bulk", bulkInsertProducts);

// GET ALL
router.get("/", getProducts);

// UPDATE (support image update too)
router.put("/:id", upload.single("image"), updateProduct);

// DELETE
router.delete("/:id", deleteProduct);

module.exports = router;