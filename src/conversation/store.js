'use strict';

const NodeCache = require('node-cache');
const config = require('../config/env');

// TTL en segundos
const TTL_SECONDS = config.CONVERSATION_TTL_MINUTES * 60;

const cache = new NodeCache({ stdTTL: TTL_SECONDS, checkperiod: 60, useClones: false });

function get(userId) {
  return cache.get(userId) || null;
}

function set(userId, state) {
  cache.set(userId, state);
}

function del(userId) {
  cache.del(userId);
}

function size() {
  return cache.keys().length;
}

module.exports = { get, set, del, size };
