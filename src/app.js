const express = require("express");
const bodyParser = require("body-parser");
const webhookRoutes = require("./routes/webhook.routes");
const cors = require("cors");
const app = express();
const productRoutes = require("./routes/product.routes");
const categoryRoutes = require("./routes/category.routes");
const path = require("path"); 

app.use(bodyParser.json());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());


app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/webhook", webhookRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);

module.exports = app;