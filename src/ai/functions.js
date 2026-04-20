'use strict';

// Definiciones de herramientas (tools) para GPT-4o.
// Cada tool mapea a una función del catálogo en catalog/search.js

const tools = [
  {
    type: 'function',
    function: {
      name: 'search_products',
      description: 'Busca productos en el catálogo de iPhones por modelo y variante opcional. Usar cuando el cliente pregunta por un modelo específico Y ya especificó la variante (ej: "iPhone 16 Pro Max", "el 15 Pro").',
      parameters: {
        type: 'object',
        properties: {
          model: {
            type: 'string',
            description: 'El modelo del iPhone, ej: "iPhone 16", "iPhone 15". NO incluir la variante aquí.',
          },
          variant: {
            type: 'string',
            description: 'La variante del iPhone. Solo incluir si el cliente lo especificó.',
            enum: ['Pro', 'Pro Max', 'Plus', 'Mini', 'standard'],
          },
          color: {
            type: 'string',
            description: 'Color opcional para filtrar, ej: "Negro", "Blanco", "Titanio".',
          },
          storage_gb: {
            type: 'number',
            description: 'Capacidad de almacenamiento en GB para filtrar, ej: 128, 256, 512.',
          },
        },
        required: ['model'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_available_models',
      description: 'Retorna todos los modelos de iPhone disponibles en el catálogo. Usar cuando el cliente pregunta qué iPhones hay disponibles sin especificar modelo.',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_variants_for_model',
      description: 'Retorna las variantes disponibles (Pro, Pro Max, etc.) para un modelo específico. Usar cuando el cliente menciona un modelo PERO NO especifica la variante, para poder preguntarle cuál quiere.',
      parameters: {
        type: 'object',
        properties: {
          model: {
            type: 'string',
            description: 'El modelo del iPhone, ej: "iPhone 17", "iPhone 16".',
          },
        },
        required: ['model'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'check_stock',
      description: 'Verifica el stock disponible para un SKU específico.',
      parameters: {
        type: 'object',
        properties: {
          sku: {
            type: 'string',
            description: 'El SKU exacto del producto.',
          },
        },
        required: ['sku'],
      },
    },
  },
];

module.exports = tools;
