'use strict';

const openai = require('./client');
const tools = require('./functions');
const { handleFunctionCall } = require('./functionHandler');
const { buildSystemPrompt } = require('./systemPrompt');
const config = require('../config/env');
const logger = require('../utils/logger');

const MODEL = 'gpt-4o';
const MAX_TOOL_ROUNDS = 5; // protección contra loops infinitos

function pruneHistory(history, maxMessages) {
  if (history.length <= maxMessages + 1) return history;
  // Siempre conservar el system prompt (índice 0) + los últimos maxMessages mensajes
  const systemPrompt = history[0];
  const recent = history.slice(-(maxMessages));
  return [systemPrompt, ...recent];
}

function buildInitialHistory() {
  return [{ role: 'system', content: buildSystemPrompt() }];
}

async function processMessage(history, userMessage, catalog) {
  // Agregar mensaje del usuario al historial
  const messages = [...history, { role: 'user', content: userMessage }];

  let rounds = 0;

  while (rounds < MAX_TOOL_ROUNDS) {
    rounds++;

    const response = await openai.chat.completions.create({
      model: MODEL,
      messages,
      tools,
      tool_choice: 'auto',
    });

    const choice = response.choices[0];
    const assistantMessage = choice.message;

    // Agregar respuesta del asistente al historial temporal
    messages.push(assistantMessage);

    // Si no hay tool calls, el agente ya tiene la respuesta final
    if (choice.finish_reason !== 'tool_calls' || !assistantMessage.tool_calls) {
      const text = assistantMessage.content || '';
      logger.debug({ rounds, text: text.slice(0, 100) }, 'Agente generó respuesta final');

      return {
        text,
        updatedHistory: pruneHistory(messages, config.MAX_HISTORY_MESSAGES),
      };
    }

    // Procesar cada tool call en paralelo
    const toolResults = await Promise.all(
      assistantMessage.tool_calls.map(async (toolCall) => {
        const args = JSON.parse(toolCall.function.arguments);
        const result = await handleFunctionCall(toolCall.function.name, args, catalog);
        return {
          role: 'tool',
          tool_call_id: toolCall.id,
          content: typeof result === 'string' ? result : JSON.stringify(result),
        };
      })
    );

    // Agregar resultados de tools al historial
    messages.push(...toolResults);
  }

  // Si se superaron los rounds máximos, retornar mensaje de error amigable
  logger.error({ rounds }, 'Agente superó el máximo de rondas de tool calling');
  return {
    text: 'Lo siento, no pude procesar tu consulta en este momento. Por favor intentá de nuevo.',
    updatedHistory: pruneHistory(messages, config.MAX_HISTORY_MESSAGES),
  };
}

module.exports = { processMessage, buildInitialHistory, pruneHistory };
