'use strict';

const store = require('./store');
const { buildInitialHistory } = require('../ai/agent');

function getOrCreateConversation(userId, channel) {
  let state = store.get(userId);
  if (!state) {
    state = {
      userId,
      channel,
      history: buildInitialHistory(),
      messageCount: 0,
      createdAt: new Date().toISOString(),
      lastActivityAt: new Date().toISOString(),
    };
    store.set(userId, state);
  }
  return state;
}

function updateHistory(userId, updatedHistory) {
  const state = store.get(userId);
  if (!state) return;
  state.history = updatedHistory;
  state.messageCount += 1;
  state.lastActivityAt = new Date().toISOString();
  store.set(userId, state);
}

function resetConversation(userId) {
  store.del(userId);
}

module.exports = { getOrCreateConversation, updateHistory, resetConversation };
