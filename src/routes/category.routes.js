const express = require("express");
const router = express.Router();

const {
  createCategory,
  getCategories,
  getCategoryById
} = require("../controllers/category.controller");

// CREATE
router.post("/", createCategory);

// GET ALL
router.get("/", getCategories);

// GET ONE
router.get("/:id", getCategoryById);

module.exports = router;