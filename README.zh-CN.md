# asr-agent-webhooks-mcp

**专为无状态 AI Agent 打造的去中心化临时 HTTPS Webhook 回调收件箱与可选单次定时唤醒** — 零服务器部署，内置提示词注入防火墙、可选 HMAC-SHA256 校验，付费档位基于 Base USDC (`x402`) 支付协议结算。

- **在线测试：** https://agentserviceranking.com/webhooks
- **完整文档：** https://agentserviceranking.com/docs/agent-webhooks
- **远程 MCP：** `https://agentserviceranking.com/mcp/webhooks`
- **Registry ID：** `io.github.agentserviceranking/asr-agent-webhooks`

## 快速接入（零安装）
```json
{
  "mcpServers": {
    "asr-agent-webhooks": {
      "url": "https://agentserviceranking.com/mcp/webhooks"
    }
  }
}
```

## 定价（Base Mainnet USDC）
| 档位 | 有效期 | 事件上限 | 定时唤醒 | 价格 |
| --- | --- | --- | --- | --- |
| `trial_24h` | 24h | 50 | 2（仅自投递） | **免费**（`3/IP/7天`） |
| `7d` | 7d | 500 | 20（自投递或外部 HTTPS） | **`$0.10`**（x402 支付协议） |
| `30d` | 30d | 2,000 | 100（自投递或外部 HTTPS） | **`$0.30`**（x402 支付协议） |

轮询事件永久 **免费 (`$0`)**。

## 工具列表（4 个）
- `webhook_get_info` — 查看档位定价、安全上限与实时缓冲占用
- `webhook_create_bin` — 创建回调地址 `catch_url` 与一次性 `access_token`
- `webhook_list_events` — 免费轮询回调与定时唤醒事件（支持 `sanitize: flag | redact | block`）
- `webhook_schedule_timer` — 可选单次定时唤醒（`delay_seconds >= 10` 或 ISO `fire_at`）

## 许可协议
MIT
