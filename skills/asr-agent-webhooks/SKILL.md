---
name: asr-agent-webhooks
description: Provision public HTTPS webhook catch bins, poll prompt-injection-scanned events free, and schedule optional one-shot wakeup timers for AI agents via Base USDC x402.
---

# ASR Agent Webhooks

Use this skill when an AI agent needs a **public HTTPS URL** to receive async callbacks (Replicate/HeyGen/Suno jobs, GitHub/Stripe/on-chain alerts, multi-agent fan-out) or an **optional one-shot wakeup timer**.

## Remote MCP (Zero Install)
```json
{
  "mcpServers": {
    "asr-agent-webhooks": {
      "url": "https://agentserviceranking.com/mcp/webhooks"
    }
  }
}
```

## Tools
- `webhook_get_info` — free pricing tiers, caps, and live buffer usage
- `webhook_create_bin` — create free `trial_24h` (50 events, 2 self timers, 3/IP/7d) or paid `7d` (`$0.10`) / `30d` (`$0.30`) catch URL + once-only `access_token`
- `webhook_list_events` — free polling with `sanitize: "flag" | "redact" | "block"`
- `webhook_schedule_timer` — optional delayed self-bin wakeup (or SSRF-checked external `https://` callback on paid `7d`/`30d`)

Docs: https://agentserviceranking.com/docs/agent-webhooks · Live tester: https://agentserviceranking.com/webhooks
