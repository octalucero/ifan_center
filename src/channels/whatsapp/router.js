'use strict';

const express = require('express');
const { handleVerification, validateSignature } = require('./verifier');
const { parseWhatsAppPayload } = require('./parser');
const { processIncoming } = require('../shared');
const logger = require('../../utils/logger');

const router = express.Router();

// Verificación del webhook (Meta llama esto una sola vez al registrar)
router.get('/', handleVerification);

// Recepción de mensajes
router.post('/', validateSignature, (req, res) => {
  // CRÍTICO: Responder 200 inmediatamente antes de cualquier procesamiento.
  // Si Meta no recibe respuesta en ~5 segundos, reintenta y genera mensajes duplicados.
  res.sendStatus(200);

  const message = parseWhatsAppPayload(req.body);
  if (!message) return;

  logger.info({ userId: message.userId }, 'Mensaje de WhatsApp recibido');

  processIncoming(message).catch((err) => {
    logger.error({ err, userId: message.userId }, 'Error procesando mensaje de WhatsApp');
  });
});

module.exports = router;
