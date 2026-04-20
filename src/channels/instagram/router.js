'use strict';

const express = require('express');
const { handleVerification, validateSignature } = require('./verifier');
const { parseInstagramPayload } = require('./parser');
const { processIncoming } = require('../shared');
const logger = require('../../utils/logger');

const router = express.Router();

router.get('/', handleVerification);

router.post('/', validateSignature, (req, res) => {
  res.sendStatus(200);

  const message = parseInstagramPayload(req.body);
  if (!message) return;

  logger.info({ userId: message.userId }, 'Mensaje de Instagram recibido');

  processIncoming(message).catch((err) => {
    logger.error({ err, userId: message.userId }, 'Error procesando mensaje de Instagram');
  });
});

module.exports = router;
