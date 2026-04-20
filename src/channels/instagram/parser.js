'use strict';

const logger = require('../../utils/logger');

function parseInstagramPayload(body) {
  try {
    const entry = body?.entry?.[0];
    const messaging = entry?.messaging;

    if (!messaging || messaging.length === 0) return null;

    const event = messaging[0];

    // Ignorar echo (mensajes que envía el propio bot) y reacciones
    if (event.message?.is_echo) return null;
    if (!event.message?.text) {
      logger.debug({ event: JSON.stringify(event).slice(0, 100) }, 'Evento de Instagram no es texto, ignorado');
      return null;
    }

    return {
      userId: `instagram:${event.sender.id}`,
      channel: 'instagram',
      text: event.message.text.trim(),
      messageId: event.message.mid,
      senderId: event.sender.id,
      timestamp: new Date(event.timestamp),
    };
  } catch (err) {
    logger.error({ err }, 'Error parseando payload de Instagram');
    return null;
  }
}

module.exports = { parseInstagramPayload };
