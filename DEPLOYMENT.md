## Deployment Guide: Discord → n8n Webhook Listener

This document covers running the listener in production via Docker or systemd.

### 1) Prerequisites
- Node 20+ or Docker
- Discord bot token and client ID
- n8n Webhook URL reachable by the listener

### 2) Environment
Create an `.env` using `.env.example` as a template. Minimum required:

```
DISCORD_BOT_TOKEN=...
DISCORD_CLIENT_ID=...
WEBHOOK_URL=https://your-n8n.example.com/webhook/discord-events
WEBHOOK_SECRET=replace-with-strong-random
```

Add allowlists as needed:

```
DISCORD_GUILD_ALLOWLIST=123,456
DISCORD_CHANNEL_ALLOWLIST=789
DISCORD_USER_ALLOWLIST=
```

### 3) Docker (recommended)

Build:
```bash
docker build -t discord-n8n-listener:latest .
```

Run:
```bash
docker run -d --name discord-n8n-listener \
  --restart unless-stopped \
  -p 8080:8080 \
  --env-file .env \
  discord-n8n-listener:latest
```

Healthcheck: `GET /healthz` on port `8080` should return `{ "status": "ok" }`.

### 4) Systemd (bare metal)

Install deps and build once:
```bash
npm ci
npm run build
```

Create service file `/etc/systemd/system/discord-n8n-listener.service`:
```
[Unit]
Description=Discord to n8n Webhook Listener
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/discord-n8n-listener
ExecStart=/usr/bin/node dist/index.js
EnvironmentFile=/opt/discord-n8n-listener/.env
Restart=always
RestartSec=3
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

Reload and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now discord-n8n-listener
sudo systemctl status discord-n8n-listener
```

### 5) n8n configuration
- Create a Webhook Trigger node at the path used in `WEBHOOK_URL`.
- Enable “Keep Raw Request Body” to verify HMAC in a Code node.
- Optionally add IF nodes to filter by `author.id` and `channel.id`.

### 6) Observability
- Logs are structured JSON via pino; pipe container logs to your stack.
- Add external probing on `/healthz`.

### 7) Security notes
- Keep `WEBHOOK_SECRET` strong and unique; rotate periodically.
- Restrict outbound egress if possible to only your n8n host.
- Use guild/channel/user allowlists to reduce exposure.

### 8) Upgrades
- With Docker: rebuild/pull image and restart container.
- With systemd: `git pull`, `npm ci`, `npm run build`, `systemctl restart`.



