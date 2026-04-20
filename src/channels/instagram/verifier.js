'use strict';

const crypto = require('crypto');
const config = require('../../config/env');
const logger = require('../../utils/logger');

function handleVerification(req, res) {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === config.WEBHOOK_VERIFY_TOKEN) {
    logger.info('Webhook de Instagram verificado correctamente');
    return res.status(200).send(challenge);
  }

  logger.warn({ mode, token }, 'Intento de verificación de webhook de Instagram fallido');
  return res.sendStatus(403);
}

function validateSignature(req, res, next) {
  const signature = req.headers['x-hub-signature-256'];
  if (!signature) {
    logger.warn('Petición de Instagram sin firma X-Hub-Signature-256');
    return res.sendStatus(401);
  }

  const rawBody = req.rawBody;
  if (!rawBody) {
    logger.error('rawBody no disponible para validar firma HMAC de Instagram');
    return res.sendStatus(500);
  }

  const expectedSig = 'sha256=' + crypto
    .createHmac('sha256', config.META_APP_SECRET)
    .update(rawBody)
    .digest('hex');

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) {
    logger.warn('Firma HMAC inválida en webhook de Instagram');
    return res.sendStatus(401);
  }

  next();
}

module.exports = { handleVerification, validateSignature };
