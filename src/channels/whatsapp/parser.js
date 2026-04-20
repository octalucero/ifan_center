'use strict';

const logger = require('../../utils/logger');

function parseWhatsAppPayload(body) {
  try {
    const entry = body?.entry?.[0];
    const change = entry?.changes?.[0];
    const value = change?.value;
    const messages = value?.messages;

    if (!messages || messages.length === 0) {
      // Puede ser una actualización de estado (delivered, read), ignorar
      return null;
    }

    const msg = messages[0];

    // Solo procesar mensajes de texto
    if (msg.type !== 'text' || !msg.text?.body) {
      logger.debug({ type: msg.type }, 'Mensaje de WhatsApp no es texto, ignorado');
      return null;
    }

    return {
      userId: `whatsapp:${msg.from}`,
      channel: 'whatsapp',
      text: msg.text.body.trim(),
      messageId: msg.id,
      senderPhone: msg.from,
      timestamp: new Date(Number(msg.timestamp) * 1000),
    };
  } catch (err) {
    logger.error({ err }, 'Error parseando payload de WhatsApp');
    return null;
  }
}

module.exports = { parseWhatsAppPayload };
