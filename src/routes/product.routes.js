const express = require("express");
const router = express.Router();
const {
  createProduct,
  bulkInsertProducts,
  getProducts
} = require("../controllers/product.controller");

router.post("/", createProduct);
router.post("/bulk", bulkInsertProducts);
router.get("/", getProducts);

module.exports = router;