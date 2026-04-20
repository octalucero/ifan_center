'use strict';

const express = require('express');
const config = require('./config/env');
const logger = require('./utils/logger');
const { getCatalog, startAutoReload } = require('./catalog/loader');
const whatsappRouter = require('./channels/whatsapp/router');
const instagramRouter = require('./channels/instagram/router');

const app = express();

// Middleware: guardar el raw body para validación HMAC en webhooks
app.use((req, res, next) => {
  let data = [];
  req.on('data', chunk => data.push(chunk));
  req.on('end', () => {
    req.rawBody = Buffer.concat(data);
    try {
      req.body = JSON.parse(req.rawBody.toString());
    } catch {
      req.body = {};
    }
    next();
  });
});

// Rutas de webhooks
app.use('/webhook/whatsapp', whatsappRouter);
app.use('/webhook/instagram', instagramRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    env: config.NODE_ENV,
  });
});

// 404 para rutas desconocidas
app.use((req, res) => {
  res.sendStatus(404);
});

// Arrancar servidor
async function start() {
  try {
    // Precarga del catálogo antes de aceptar requests
    logger.info('Cargando catálogo de productos...');
    getCatalog();

    // Iniciar recarga automática en background
    startAutoReload();

    app.listen(config.PORT, () => {
      logger.info({ port: config.PORT, env: config.NODE_ENV }, 'Servidor iFan Center iniciado');
      logger.info('Webhooks disponibles en:');
      logger.info(`  POST /webhook/whatsapp`);
      logger.info(`  POST /webhook/instagram`);
    });
  } catch (err) {
    logger.error({ err }, 'Error fatal al iniciar el servidor');
    process.exit(1);
  }
}

start();
