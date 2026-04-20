#!/usr/bin/env node
'use strict';

// Script para generar el archivo data/catalog.xlsx de ejemplo.
// Ejecutar UNA SOLA VEZ para crear la plantilla.
// Luego editar el Excel con los datos reales del negocio.

const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

const products = [
  { sku: 'IP15-128-BLK',    model: 'iPhone 15', variant: 'standard', color: 'Negro',          storage_gb: 128, price_mxn: 14999, stock: 5,  condition: 'new', notes: '' },
  { sku: 'IP15-256-BLK',    model: 'iPhone 15', variant: 'standard', color: 'Negro',          storage_gb: 256, price_mxn: 17999, stock: 3,  condition: 'new', notes: '' },
  { sku: 'IP15-128-WHT',    model: 'iPhone 15', variant: 'standard', color: 'Blanco',         storage_gb: 128, price_mxn: 14999, stock: 4,  condition: 'new', notes: '' },
  { sku: 'IP15P-128-BLK',   model: 'iPhone 15', variant: 'Plus',     color: 'Negro',          storage_gb: 128, price_mxn: 17499, stock: 2,  condition: 'new', notes: '' },
  { sku: 'IP15P-256-BLK',   model: 'iPhone 15', variant: 'Plus',     color: 'Negro',          storage_gb: 256, price_mxn: 20499, stock: 1,  condition: 'new', notes: '' },
  { sku: 'IP15PR-128-BLK',  model: 'iPhone 15', variant: 'Pro',      color: 'Titanio Negro',  storage_gb: 128, price_mxn: 21999, stock: 3,  condition: 'new', notes: '' },
  { sku: 'IP15PR-256-NAT',  model: 'iPhone 15', variant: 'Pro',      color: 'Titanio Natural',storage_gb: 256, price_mxn: 24999, stock: 2,  condition: 'new', notes: '' },
  { sku: 'IP15PM-256-BLK',  model: 'iPhone 15', variant: 'Pro Max',  color: 'Titanio Negro',  storage_gb: 256, price_mxn: 27999, stock: 2,  condition: 'new', notes: '' },
  { sku: 'IP15PM-512-TIT',  model: 'iPhone 15', variant: 'Pro Max',  color: 'Titanio',        storage_gb: 512, price_mxn: 33999, stock: 1,  condition: 'new', notes: '' },

  { sku: 'IP16-128-BLK',    model: 'iPhone 16', variant: 'standard', color: 'Negro',          storage_gb: 128, price_mxn: 18999, stock: 8,  condition: 'new', notes: '' },
  { sku: 'IP16-128-WHT',    model: 'iPhone 16', variant: 'standard', color: 'Blanco',         storage_gb: 128, price_mxn: 18999, stock: 6,  condition: 'new', notes: '' },
  { sku: 'IP16-256-BLK',    model: 'iPhone 16', variant: 'standard', color: 'Negro',          storage_gb: 256, price_mxn: 21999, stock: 4,  condition: 'new', notes: '' },
  { sku: 'IP16P-128-BLK',   model: 'iPhone 16', variant: 'Plus',     color: 'Negro',          storage_gb: 128, price_mxn: 21999, stock: 3,  condition: 'new', notes: '' },
  { sku: 'IP16P-256-WHT',   model: 'iPhone 16', variant: 'Plus',     color: 'Blanco',         storage_gb: 256, price_mxn: 24999, stock: 2,  condition: 'new', notes: '' },
  { sku: 'IP16PR-128-BLK',  model: 'iPhone 16', variant: 'Pro',      color: 'Titanio Negro',  storage_gb: 128, price_mxn: 27999, stock: 5,  condition: 'new', notes: '' },
  { sku: 'IP16PR-256-NAT',  model: 'iPhone 16', variant: 'Pro',      color: 'Titanio Natural',storage_gb: 256, price_mxn: 30999, stock: 3,  condition: 'new', notes: '' },
  { sku: 'IP16PR-512-DES',  model: 'iPhone 16', variant: 'Pro',      color: 'Desierto',       storage_gb: 512, price_mxn: 37999, stock: 1,  condition: 'new', notes: '' },
  { sku: 'IP16PM-256-BLK',  model: 'iPhone 16', variant: 'Pro Max',  color: 'Titanio Negro',  storage_gb: 256, price_mxn: 34999, stock: 4,  condition: 'new', notes: '' },
  { sku: 'IP16PM-512-TIT',  model: 'iPhone 16', variant: 'Pro Max',  color: 'Titanio',        storage_gb: 512, price_mxn: 41999, stock: 2,  condition: 'new', notes: '' },
  { sku: 'IP16PM-1T-BLK',   model: 'iPhone 16', variant: 'Pro Max',  color: 'Titanio Negro',  storage_gb: 1024,price_mxn: 48999, stock: 1,  condition: 'new', notes: '' },
];

const outputPath = path.resolve(__dirname, '../data/catalog.xlsx');
fs.mkdirSync(path.dirname(outputPath), { recursive: true });

const worksheet = xlsx.utils.json_to_sheet(products);
const workbook = xlsx.utils.book_new();
xlsx.utils.book_append_sheet(workbook, worksheet, 'Products');

// Ancho de columnas para mejor visualización
worksheet['!cols'] = [
  { wch: 18 }, // sku
  { wch: 12 }, // model
  { wch: 10 }, // variant
  { wch: 18 }, // color
  { wch: 12 }, // storage_gb
  { wch: 12 }, // price_mxn
  { wch: 8  }, // stock
  { wch: 12 }, // condition
  { wch: 30 }, // notes
];

xlsx.writeFile(workbook, outputPath);
console.log(`Catálogo generado en: ${outputPath}`);
console.log(`Total productos: ${products.length}`);
