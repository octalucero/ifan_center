'use strict';

const Joi = require('joi');

const VALID_VARIANTS = ['Pro', 'Pro Max', 'Plus', 'Mini', 'standard'];
const VALID_CONDITIONS = ['new', 'refurbished'];

const productSchema = Joi.object({
  sku: Joi.string().trim().min(1).required(),
  model: Joi.string().trim().min(1).required(),
  variant: Joi.string().trim().valid(...VALID_VARIANTS).required(),
  color: Joi.string().trim().min(1).required(),
  storage_gb: Joi.number().integer().positive().required(),
  price_mxn: Joi.number().positive().required(),
  stock: Joi.number().integer().min(0).required(),
  condition: Joi.string().trim().valid(...VALID_CONDITIONS).default('new'),
  notes: Joi.string().trim().allow('', null).optional(),
});

function validateRow(row) {
  return productSchema.validate(row, { abortEarly: false, stripUnknown: true });
}

module.exports = { validateRow, VALID_VARIANTS, VALID_CONDITIONS };
