const axios = require("axios");

const BASE_URL = "https://graph.facebook.com/v19.0";
const ACCESS_TOKEN = process.env.WHATSAPP_TOKEN;
const CATALOG_ID = process.env.WHATSAPP_CATALOG_ID;

// 🔹 Create Product in Meta Catalog
const createMetaProduct = async (product) => {
  const retailerId = `retailer_${Date.now()}`;

  const response = await axios.post(
    `${BASE_URL}/${CATALOG_ID}/products`,
    {
      name: product.name,
      retailer_id: retailerId,
      price: product.price * 100, // paise
      currency: "INR",
      availability: product.inStock ? "in stock" : "out of stock",
      description: product.name,
      image_url: product.image
    },
    {
      params: {
        access_token: ACCESS_TOKEN
      }
    }
  );

  return {
    metaProductId: response.data.id,
    retailerId
  };
};

// 🔹 Update Product in Meta
const updateMetaProduct = async (metaProductId, product) => {
  await axios.post(
    `${BASE_URL}/${metaProductId}`,
    {
      price: product.price * 100,
      availability: product.inStock ? "in stock" : "out of stock",
      image_url: product.image
    },
    {
      params: {
        access_token: ACCESS_TOKEN
      }
    }
  );
};

// 🔹 Delete Product from Meta
const deleteMetaProduct = async (metaProductId) => {
  await axios.delete(
    `${BASE_URL}/${metaProductId}`,
    {
      params: {
        access_token: ACCESS_TOKEN
      }
    }
  );
};

module.exports = {
  createMetaProduct,
  updateMetaProduct,
  deleteMetaProduct
};