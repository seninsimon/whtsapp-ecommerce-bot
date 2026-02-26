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
      }
    );

    return response.data;
  } catch (error) {
    console.error("WhatsApp API Error:", error.response?.data || error.message);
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

const sendListMessage = async (to, bodyText, buttonText, sections) => {
  return sendRequest({
    messaging_product: "whatsapp",
    to,
    type: "interactive",
    interactive: {
      type: "list",
      body: { text: bodyText },
      action: {
        button: buttonText, // max 20 characters
        sections,
      },
    },
  });
};

module.exports = {
  sendTextMessage,
  sendButtonMessage,
  sendListMessage,
};