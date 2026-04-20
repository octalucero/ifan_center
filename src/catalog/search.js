'use strict';

function normalizeModelName(name) {
  return String(name).trim().toLowerCase().replace(/\s+/g, ' ');
}

function modelMatches(productModel, searchModel) {
  return normalizeModelName(productModel) === normalizeModelName(searchModel);
}

function variantMatches(productVariant, searchVariant) {
  if (!searchVariant) return true;
  return normalizeModelName(productVariant) === normalizeModelName(searchVariant);
}

function searchByModel(catalog, modelName) {
  if (!modelName) return [];
  return catalog.filter(p => modelMatches(p.model, modelName));
}

function searchByModelAndVariant(catalog, modelName, variant, color, storageGb) {
  let results = searchByModel(catalog, modelName);

  if (variant) {
    results = results.filter(p => variantMatches(p.variant, variant));
  }
  if (color) {
    const c = normalizeModelName(color);
    results = results.filter(p => normalizeModelName(p.color).includes(c));
  }
  if (storageGb) {
    results = results.filter(p => p.storage_gb === Number(storageGb));
  }

  return results;
}

function getAvailableModels(catalog) {
  const models = [...new Set(catalog.map(p => p.model))];
  return models.sort();
}

function getVariantsForModel(catalog, modelName) {
  const products = searchByModel(catalog, modelName);
  const variants = [...new Set(products.map(p => p.variant))];
  return variants.sort();
}

function getStockInfo(catalog, sku) {
  const product = catalog.find(p => p.sku === sku);
  if (!product) return null;
  return { sku: product.sku, stock: product.stock, inStock: product.stock > 0 };
}

function formatProductList(products) {
  if (!products || products.length === 0) {
    return 'No encontramos productos con esas características.';
  }

  return products.map(p => {
    const stockStatus = p.stock > 0 ? `Stock: ${p.stock} unidades` : 'SIN STOCK';
    const notes = p.notes ? ` — ${p.notes}` : '';
    return `• ${p.model} ${p.variant} | ${p.color} | ${p.storage_gb}GB | $${p.price_mxn.toLocaleString('es-MX')} MXN | ${stockStatus}${notes}`;
  }).join('\n');
}

module.exports = {
  searchByModel,
  searchByModelAndVariant,
  getAvailableModels,
  getVariantsForModel,
  getStockInfo,
  formatProductList,
};
