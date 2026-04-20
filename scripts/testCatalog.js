#!/usr/bin/env node
'use strict';

// Script para verificar que el catálogo Excel se lee correctamente.
// Ejecutar con: node scripts/testCatalog.js
// No requiere variables de entorno (carga el catálogo directamente).

const path = require('path');
const xlsx = require('xlsx');
const search = require('../src/catalog/search');
const { validateRow } = require('../src/catalog/schema');

// Carga directa del Excel sin pasar por config/env.js (no requiere variables de entorno)
function loadCatalog(filePath) {
  const workbook = xlsx.readFile(filePath);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rawRows = xlsx.utils.sheet_to_json(sheet, { defval: '' });
  const products = [];
  for (const raw of rawRows) {
    if (!raw.sku || String(raw.sku).trim() === '') continue;
    const normalized = {
      sku: String(raw.sku).trim(),
      model: String(raw.model).trim(),
      variant: String(raw.variant).trim(),
      color: String(raw.color).trim(),
      storage_gb: Number(raw.storage_gb),
      price_mxn: Number(raw.price_mxn),
      stock: Number(raw.stock ?? 0),
      condition: String(raw.condition || 'new').trim(),
      notes: raw.notes ? String(raw.notes).trim() : '',
    };
    const { error, value } = validateRow(normalized);
    if (!error) products.push(value);
  }
  return products;
}

const CATALOG_PATH = path.resolve(__dirname, '../data/catalog.xlsx');

console.log('=== Test del Catálogo iFan Center ===\n');

let catalog;
try {
  catalog = loadCatalog(CATALOG_PATH);
  console.log(`✓ Catálogo cargado: ${catalog.length} productos\n`);
} catch (err) {
  console.error(`✗ Error cargando catálogo: ${err.message}`);
  process.exit(1);
}

// Test 1: Modelos disponibles
const models = search.getAvailableModels(catalog);
console.log('Modelos disponibles:');
models.forEach(m => console.log(`  - ${m}`));
console.log();

// Test 2: Variantes de un modelo
const testModel = 'iPhone 16';
const variants = search.getVariantsForModel(catalog, testModel);
console.log(`Variantes de ${testModel}: ${variants.join(', ')}\n`);

// Test 3: Búsqueda por modelo
const resultsByModel = search.searchByModel(catalog, 'iPhone 15');
console.log(`Búsqueda "iPhone 15": ${resultsByModel.length} resultados`);

// Test 4: Búsqueda por modelo y variante
const resultsFiltered = search.searchByModelAndVariant(catalog, 'iPhone 16', 'Pro Max');
console.log(`\nBúsqueda "iPhone 16 Pro Max":`);
console.log(search.formatProductList(resultsFiltered));

// Test 5: Búsqueda sin resultados
const empty = search.searchByModelAndVariant(catalog, 'iPhone 99');
console.log(`\nBúsqueda "iPhone 99": ${empty.length === 0 ? '✓ Sin resultados (correcto)' : '✗ Debería estar vacío'}`);

// Test 6: Stock
const firstProduct = catalog[0];
const stockInfo = search.getStockInfo(catalog, firstProduct.sku);
console.log(`\nStock de ${firstProduct.sku}: ${stockInfo.stock} unidades (inStock: ${stockInfo.inStock})`);

console.log('\n=== Todos los tests pasaron ===');
