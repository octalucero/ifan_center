'use strict';

const search = require('../catalog/search');
const logger = require('../utils/logger');

async function handleFunctionCall(functionName, args, catalog) {
  logger.debug({ functionName, args }, 'Ejecutando tool del agente');

  switch (functionName) {
    case 'search_products': {
      const results = search.searchByModelAndVariant(
        catalog,
        args.model,
        args.variant,
        args.color,
        args.storage_gb
      );
      return search.formatProductList(results);
    }

    case 'get_available_models': {
      const models = search.getAvailableModels(catalog);
      if (models.length === 0) return 'No hay modelos disponibles en este momento.';
      return `Modelos disponibles: ${models.join(', ')}`;
    }

    case 'get_variants_for_model': {
      const variants = search.getVariantsForModel(catalog, args.model);
      if (variants.length === 0) return `No encontramos variantes para ${args.model}.`;
      return `Variantes disponibles para ${args.model}: ${variants.join(', ')}`;
    }

    case 'check_stock': {
      const info = search.getStockInfo(catalog, args.sku);
      if (!info) return `No encontramos el producto con SKU: ${args.sku}`;
      return info.inStock
        ? `El producto ${args.sku} tiene ${info.stock} unidades en stock.`
        : `El producto ${args.sku} actualmente NO tiene stock.`;
    }

    default:
      logger.warn({ functionName }, 'Función desconocida llamada por el agente');
      throw new Error(`Función desconocida: ${functionName}`);
  }
}

module.exports = { handleFunctionCall };
