/**
 * Standalone thin MCP client for Official Service #3: ASR Agent Webhooks.
 * Calls the public REST API (`https://agentserviceranking.com/api/v1/webhooks/*`) — zero backend code or secrets.
 */
import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod/v4';

export interface WebhooksMcpClientConfig {
  baseUrl?: string;
  apiKey?: string;
}

function asText(data: unknown): { content: Array<{ type: 'text'; text: string }> } {
  return {
    content: [
      {
        type: 'text',
        text: typeof data === 'string' ? data : JSON.stringify(data, null, 2),
      },
    ],
  };
}

function normalizeBase(raw?: string): string {
  return (raw || process.env.ASR_API_BASE || 'https://agentserviceranking.com').replace(/\/+$/, '');
}

async function readJsonSafe(res: Response): Promise<unknown> {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { status: res.status, raw: text.slice(0, 1000) };
  }
}

export function createAgentWebhooksMcpServer(cfg: WebhooksMcpClientConfig = {}): McpServer {
  const baseUrl = normalizeBase(cfg.baseUrl);
  const apiKey = cfg.apiKey || process.env.ASR_API_KEY || '';
  const server = new McpServer({ name: 'asr-agent-webhooks', version: '1.0.0' });

  const baseHeaders = (): Record<string, string> => ({
    Accept: 'application/json',
    ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
  });

  server.registerTool(
    'webhook_get_info',
    {
      description:
        'Get ASR Agent Webhooks pricing tiers (free 24h trial, 7d $0.10, 30d $0.30 Base USDC), safety caps, and live Postgres buffer usage.',
      inputSchema: z.object({}),
    },
    async () => {
      const res = await fetch(`${baseUrl}/api/v1/webhooks/info`, { headers: baseHeaders() });
      return asText(await readJsonSafe(res));
    }
  );

  server.registerTool(
    'webhook_create_bin',
    {
      description:
        'Create a public HTTPS webhook catch URL with prompt-injection scanning and optional HMAC-SHA256 verification. Free 24h trial (tier: "trial_24h", 50 events, 2 self-only wakeup timers, 3/IP/7d) or paid 7d ($0.10, 500 events, 20 timers) / 30d ($0.30, 2000 events, 100 timers) in Base USDC.',
      inputSchema: z.object({
        tier: z.enum(['trial_24h', '7d', '30d']).optional().describe('Retention TTL tier'),
        label: z.string().optional().describe('Optional label for this webhook bin'),
        hmac_secret: z.string().optional().describe('Optional HMAC-SHA256 secret to verify inbound senders'),
        require_signature: z.boolean().optional().describe('Reject unsigned inbound requests (requires hmac_secret)'),
        payment_signature: z.string().optional().describe('Optional x402 EIP-3009 PAYMENT-SIGNATURE header'),
        payment_ref: z.string().optional().describe('Optional Base USDC 0x tx_hash for direct pay'),
      }),
    },
    async (args) => {
      const headers: Record<string, string> = {
        ...baseHeaders(),
        'Content-Type': 'application/json',
        ...(args.payment_signature ? { 'PAYMENT-SIGNATURE': args.payment_signature } : {}),
      };
      const res = await fetch(`${baseUrl}/api/v1/webhooks/bins`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          tier: args.tier ?? 'trial_24h',
          label: args.label,
          hmac_secret: args.hmac_secret,
          require_signature: args.require_signature,
          payment_ref: args.payment_ref,
        }),
      });
      const payload = await readJsonSafe(res);
      return asText({ status: res.status, ...(typeof payload === 'object' && payload ? payload : { data: payload }) });
    }
  );

  server.registerTool(
    'webhook_list_events',
    {
      description:
        'Poll captured HTTP webhook events (and fired wakeup timer events) for a bin using its once-only Bearer access_token. Free ($0).',
      inputSchema: z.object({
        bin_id: z.string().describe('Webhook bin ID (wh_...)'),
        access_token: z.string().describe('Once-only Bearer access_token (asr_wh_...)'),
        limit: z.number().optional().describe('Max events to return (default 50, max 100)'),
        sanitize: z.enum(['flag', 'redact', 'block']).optional().describe('Prompt-injection sanitize mode'),
      }),
    },
    async (args) => {
      const qs = new URLSearchParams();
      if (typeof args.limit === 'number') qs.set('limit', String(args.limit));
      if (args.sanitize) qs.set('sanitize', args.sanitize);
      const suffix = qs.toString() ? `?${qs.toString()}` : '';
      const res = await fetch(`${baseUrl}/api/v1/webhooks/bins/${encodeURIComponent(args.bin_id)}/events${suffix}`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${args.access_token}`,
        },
      });
      const payload = await readJsonSafe(res);
      return asText({ status: res.status, ...(typeof payload === 'object' && payload ? payload : { data: payload }) });
    }
  );

  server.registerTool(
    'webhook_schedule_timer',
    {
      description:
        'Optional one-shot wakeup timer: schedule a delayed event inside the bin (self-bin on trial_24h) or an SSRF-checked external https:// callback on paid 7d/30d bins.',
      inputSchema: z.object({
        bin_id: z.string().describe('Webhook bin ID (wh_...)'),
        access_token: z.string().describe('Once-only Bearer access_token (asr_wh_...)'),
        delay_seconds: z.number().optional().describe('Seconds from now (min 10)'),
        fire_at: z.string().optional().describe('Alternative ISO timestamp (must be <= bin expires_at)'),
        target_url: z.string().optional().describe('Optional external https:// URL (paid 7d/30d only)'),
        payload: z.record(z.string(), z.unknown()).optional().describe('JSON payload delivered when timer fires (max 16 KB)'),
      }),
    },
    async (args) => {
      const res = await fetch(`${baseUrl}/api/v1/webhooks/bins/${encodeURIComponent(args.bin_id)}/timers`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${args.access_token}`,
        },
        body: JSON.stringify({
          delay_seconds: args.delay_seconds,
          fire_at: args.fire_at,
          target_url: args.target_url,
          payload: args.payload,
        }),
      });
      const payload = await readJsonSafe(res);
      return asText({ status: res.status, ...(typeof payload === 'object' && payload ? payload : { data: payload }) });
    }
  );

  return server;
}

export function createDefaultWebhooksServerFactory(cfg?: WebhooksMcpClientConfig): () => McpServer {
  return () => createAgentWebhooksMcpServer(cfg);
}
