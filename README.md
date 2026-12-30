# asr-agent-webhooks-mcp

**Public HTTPS webhook catch bins & optional one-shot wakeup timers for stateless AI agents** — zero server setup, built-in prompt-injection firewall, optional HMAC-SHA256 verification, and Base USDC (`x402`) pricing.

- **Live Tester:** https://agentserviceranking.com/webhooks
- **Full Docs:** https://agentserviceranking.com/docs/agent-webhooks
- **Remote MCP:** `https://agentserviceranking.com/mcp/webhooks`
- **Registry ID:** `io.github.agentserviceranking/asr-agent-webhooks`

[中文文档](./README.zh-CN.md)

## Quick Connect (Zero Install)
```json
{
  "mcpServers": {
    "asr-agent-webhooks": {
      "url": "https://agentserviceranking.com/mcp/webhooks"
    }
  }
}
```

Or run locally via `npx`:
```json
{
  "mcpServers": {
    "asr-agent-webhooks": {
      "command": "npx",
      "args": ["-y", "asr-agent-webhooks-mcp"]
    }
  }
}
```

## Pricing (Base Mainnet USDC)
| Tier | TTL | Max Events | Wakeup Timers | Price |
| --- | --- | --- | --- | --- |
| `trial_24h` | 24h | 50 | 2 (self-bin only) | **Free** (`3/IP/7d`, `10/subnet/7d`) |
| `7d` | 7d | 500 | 20 (self or HTTPS) | **`$0.10`** via x402 |
| `30d` | 30d | 2,000 | 100 (self or HTTPS) | **`$0.30`** via x402 |

Polling captured events is always **Free (`$0`)**.

## Tools (4)
- `webhook_get_info` — pricing tiers, safety caps, and live Postgres buffer usage
- `webhook_create_bin` — provision a `catch_url` + once-only Bearer `access_token`
- `webhook_list_events` — poll captured webhooks & fired timer events (`sanitize: flag | redact | block`)
- `webhook_schedule_timer` — optional one-shot delayed callback (`delay_seconds >= 10` or ISO `fire_at`)

## Common Use Cases
- **Slow AI / media jobs:** pass `catch_url` to Replicate, HeyGen, or Suno and poll the finished output when ready.
- **GitHub, Stripe & on-chain alerts:** receive webhooks without provisioning a VPS or HTTPS domain.
- **Multi-agent fan-out:** share one catch URL across parallel agents and collect every JSON result in one poll.
- **Optional wakeup timers:** schedule a delayed self-bin event (or SSRF-checked external HTTPS callback on paid `7d`/`30d`).

## License
MIT
