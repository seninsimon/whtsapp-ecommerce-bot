const axios = require("axios");

const sendRequest = async (data) => {
  try {
    const response = await axios.post(
      `https://graph.facebook.com/v18.0/${process.env.PHONE_NUMBER_ID}/messages`,
      data,
      {
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
      },
    );
    return response.data;
  } catch (error) {
    console.error(
      "Meta API Error:",
      error.response
        ? JSON.stringify(error.response.data, null, 2)
        : error.message,
    );
    throw error;
  }
};

const sendTextMessage = async (to, message) => {
  return sendRequest({
    messaging_product: "whatsapp",
    to,
    type: "text",
    text: { body: message },
  });
};

const sendButtonMessage = async (to, bodyText, buttons) => {
  return sendRequest({
    messaging_product: "whatsapp",
    to,
    type: "interactive",
    interactive: {
      type: "button",
      body: { text: bodyText },
      action: {
        buttons: buttons.map((btn) => ({
          type: "reply",
          reply: {
            id: btn.id,
            title: btn.title,
          },
        })),
      },
    },
  });
};

const sendListMessage = async (to, bodyText, sections) => {
  return sendRequest({
    messaging_product: "whatsapp",
    to,
    type: "interactive",
    interactive: {
      type: "list",
      body: { text: bodyText },
      action: {
        button: "View Products",
        sections,
      },
    },
  });
};

const sendCatalogMessage = async (to, message) => {
  return sendRequest({
    messaging_product: "whatsapp",
    to,
    type: "interactive",
    interactive: {
      type: "catalog_message",
      body: { text: message },
      action: {
        name: "catalog_message",
      },
    },
  });
};

module.exports = {
  sendTextMessage,
  sendButtonMessage,
  sendListMessage,
  sendCatalogMessage,
};
