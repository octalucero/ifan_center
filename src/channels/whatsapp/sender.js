'use strict';

const axios = require('axios');
const config = require('../../config/env');
const logger = require('../../utils/logger');

const BASE_URL = `https://graph.facebook.com/v19.0/${config.WHATSAPP_PHONE_NUMBER_ID}/messages`;

async function sendWhatsAppMessage(to, text) {
  try {
    await axios.post(
      BASE_URL,
      {
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: text },
      },
      {
        headers: {
          Authorization: `Bearer ${config.WHATSAPP_TOKEN}`,
          'Content-Type': 'application/json',
        },
      }
    );
    logger.debug({ to }, 'Mensaje de WhatsApp enviado');
  } catch (err) {
    const detail = err.response?.data || err.message;
    logger.error({ to, detail }, 'Error enviando mensaje de WhatsApp');
    throw err;
  }
}

module.exports = { sendWhatsAppMessage };
