'use strict';

const xlsx = require('xlsx');
const path = require('path');
const config = require('../config/env');
const logger = require('../utils/logger');
const { validateRow } = require('./schema');

let cachedCatalog = null;
let lastLoaded = 0;
let reloadTimer = null;

function normalizeRow(raw) {
  return {
    sku: String(raw.sku || '').trim(),
    model: String(raw.model || '').trim(),
    variant: String(raw.variant || '').trim(),
    color: String(raw.color || '').trim(),
    storage_gb: Number(raw.storage_gb),
    price_mxn: Number(raw.price_mxn),
    stock: Number(raw.stock ?? 0),
    condition: String(raw.condition || 'new').trim().toLowerCase(),
    notes: raw.notes ? String(raw.notes).trim() : '',
  };
}

function loadCatalog(filePath) {
  const resolvedPath = path.resolve(filePath);
  logger.info({ path: resolvedPath }, 'Cargando catálogo desde Excel');

  const workbook = xlsx.readFile(resolvedPath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rawRows = xlsx.utils.sheet_to_json(sheet, { defval: '' });

  const products = [];
  for (const [i, raw] of rawRows.entries()) {
    if (!raw.sku || String(raw.sku).trim() === '') continue;

    const normalized = normalizeRow(raw);
    const { error, value } = validateRow(normalized);

    if (error) {
      logger.warn({ row: i + 2, sku: normalized.sku, errors: error.details.map(d => d.message) },
        'Fila del catálogo inválida, omitida');
      continue;
    }

    products.push(value);
  }

  logger.info({ total: products.length }, 'Catálogo cargado correctamente');
  return products;
}

function getCatalog() {
  const now = Date.now();
  const stale = now - lastLoaded > config.CATALOG_RELOAD_INTERVAL_MS;

  if (!cachedCatalog || stale) {
    try {
      cachedCatalog = loadCatalog(config.CATALOG_PATH);
      lastLoaded = Date.now();
    } catch (err) {
      if (cachedCatalog) {
        logger.error({ err }, 'Error recargando catálogo, usando versión anterior');
      } else {
        throw new Error(`No se pudo cargar el catálogo: ${err.message}`);
      }
    }
  }

  return cachedCatalog;
}

function startAutoReload() {
  if (reloadTimer) return;
  reloadTimer = setInterval(() => {
    try {
      cachedCatalog = loadCatalog(config.CATALOG_PATH);
      lastLoaded = Date.now();
      logger.info('Catálogo recargado automáticamente');
    } catch (err) {
      logger.error({ err }, 'Error en recarga automática del catálogo');
    }
  }, config.CATALOG_RELOAD_INTERVAL_MS);
  reloadTimer.unref();
}

module.exports = { getCatalog, loadCatalog, startAutoReload };
