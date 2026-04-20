'use strict';

const axios = require('axios');
const config = require('../../config/env');
const logger = require('../../utils/logger');

const BASE_URL = 'https://graph.facebook.com/v19.0/me/messages';

async function sendInstagramMessage(recipientId, text) {
  try {
    await axios.post(
      BASE_URL,
      {
        recipient: { id: recipientId },
        message: { text },
        messaging_type: 'RESPONSE',
      },
      {
        headers: {
          Authorization: `Bearer ${config.INSTAGRAM_PAGE_ACCESS_TOKEN}`,
          'Content-Type': 'application/json',
        },
      }
    );
    logger.debug({ recipientId }, 'Mensaje de Instagram enviado');
  } catch (err) {
    const detail = err.response?.data || err.message;
    logger.error({ recipientId, detail }, 'Error enviando mensaje de Instagram');
    throw err;
  }
}

module.exports = { sendInstagramMessage };
