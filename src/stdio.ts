#!/usr/bin/env node
/**
 * Local / npx MCP entry (stdio) for ASR Agent Webhooks.
 * Thin client — calls the public https://agentserviceranking.com/api/v1/webhooks/* API only.
 */
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createDefaultWebhooksServerFactory } from './create-server.js';

try {
  serveStdio(createDefaultWebhooksServerFactory());
} catch (err) {
  console.error('[asr-agent-webhooks-mcp]', err);
  process.exit(1);
}
