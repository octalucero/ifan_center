'use strict';

require('dotenv').config();

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variable de entorno requerida no definida: ${name}\nAsegurate de copiar .env.example a .env y completar los valores.`);
  }
  return value;
}

module.exports = Object.freeze({
  PORT: parseInt(process.env.PORT || '3000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',

  OPENAI_API_KEY: requireEnv('OPENAI_API_KEY'),

  META_APP_SECRET: requireEnv('META_APP_SECRET'),
  WEBHOOK_VERIFY_TOKEN: requireEnv('WEBHOOK_VERIFY_TOKEN'),

  WHATSAPP_TOKEN: requireEnv('WHATSAPP_TOKEN'),
  WHATSAPP_PHONE_NUMBER_ID: requireEnv('WHATSAPP_PHONE_NUMBER_ID'),

  INSTAGRAM_PAGE_ACCESS_TOKEN: requireEnv('INSTAGRAM_PAGE_ACCESS_TOKEN'),
  INSTAGRAM_PAGE_ID: requireEnv('INSTAGRAM_PAGE_ID'),

  CATALOG_PATH: process.env.CATALOG_PATH || './data/catalog.xlsx',
  CATALOG_RELOAD_INTERVAL_MS: parseInt(process.env.CATALOG_RELOAD_INTERVAL_MS || '300000', 10),

  CONVERSATION_TTL_MINUTES: parseInt(process.env.CONVERSATION_TTL_MINUTES || '30', 10),
  MAX_HISTORY_MESSAGES: parseInt(process.env.MAX_HISTORY_MESSAGES || '20', 10),
});
