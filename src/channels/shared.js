'use strict';

const { getCatalog } = require('../catalog/loader');
const { processMessage } = require('../ai/agent');
const { getOrCreateConversation, updateHistory } = require('../conversation/manager');
const { sendWhatsAppMessage } = require('./whatsapp/sender');
const { sendInstagramMessage } = require('./instagram/sender');
const logger = require('../utils/logger');

async function processIncoming(message) {
  const { userId, channel, text } = message;

  logger.debug({ userId, channel, text: text.slice(0, 80) }, 'Procesando mensaje entrante');

  // Obtener catálogo y estado de conversación
  const catalog = getCatalog();
  const state = getOrCreateConversation(userId, channel);

  // Llamar al agente con el historial actual
  const { text: responseText, updatedHistory } = await processMessage(
    state.history,
    text,
    catalog
  );

  // Persistir el historial actualizado
  updateHistory(userId, updatedHistory);

  // Enviar respuesta por el canal correspondiente
  if (channel === 'whatsapp') {
    await sendWhatsAppMessage(message.senderPhone, responseText);
  } else if (channel === 'instagram') {
    await sendInstagramMessage(message.senderId, responseText);
  } else {
    logger.warn({ channel }, 'Canal desconocido, no se envió respuesta');
  }

  logger.info({ userId, channel }, 'Mensaje procesado y respuesta enviada');
}

module.exports = { processIncoming };
