'use strict';

const { OpenAI } = require('openai');
const config = require('../config/env');

const openai = new OpenAI({ apiKey: config.OPENAI_API_KEY });

module.exports = openai;
