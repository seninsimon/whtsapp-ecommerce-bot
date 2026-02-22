require("dotenv").config();
const { sendCatalogMessage } = require("./src/services/whatspp.service");

// Use a random test number
sendCatalogMessage("1234567890", "Testing catalog message")
  .then(() => console.log("Success!"))
  .catch((err) => console.error("Test completed."));
