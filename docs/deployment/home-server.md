# Home server web deployment

Temporary public site: `https://tarjuman.sidalikharef.cc`

This deploys only the Next.js marketing website (`apps/web`). It does not deploy the API, PostgreSQL, Redis, Celery, or AI models.

## Server

- Host: `sid@192.168.100.47` (`ssh sid-home`)
- Deploy dir: `~/deployments/tarjuman`
- Container: `tarjuman-web`
- Bind: `127.0.0.1:3600:3000`
- Health: `http://127.0.0.1:3600/api/health`
- Tunnel: existing `siddev` Cloudflare Tunnel (`/etc/cloudflared/config.yml`)

## Deploy

From the repo root:

```bash
./scripts/deploy-web.sh
```

Variables:

- `TARJUMAN_DEPLOY_HOST` (default `sid-home`)
- `TARJUMAN_DEPLOY_DIR` (default `~/deployments/tarjuman`)
- `NEXT_PUBLIC_SITE_URL` (default `https://tarjuman.sidalikharef.cc`)
- `TARJUMAN_WEB_BIND` (default `127.0.0.1:3600`)
- `TARJUMAN_WEB_PORT` (default `3600`)

The script builds `tarjuman-web:<git-sha>`, copies `infra/docker/compose.web.yml`, transfers the image over SSH, records the previous/current image, starts the container, and checks `/api/health`.

## Rollback

```bash
./scripts/rollback-web.sh
```

Rollback uses `~/deployments/tarjuman/previous-image.txt`.

## Cloudflare Tunnel

The tunnel ingress needs this entry before the final `http_status:404` rule:

```yaml
  - hostname: tarjuman.sidalikharef.cc
    service: http://127.0.0.1:3600
```

Commands (require sudo for config edit/restart):

```bash
sudo cp /etc/cloudflared/config.yml /etc/cloudflared/config.yml.bak-$(date +%Y%m%d-%H%M%S)
sudoedit /etc/cloudflared/config.yml   # add ingress entry above the 404 rule
sudo cloudflared tunnel ingress validate --config /etc/cloudflared/config.yml
sudo systemctl restart cloudflared
sudo systemctl status cloudflared --no-pager
```

DNS route (uses existing `~/.cloudflared/cert.pem`):

```bash
cloudflared tunnel route dns siddev tarjuman.sidalikharef.cc
```

## Verify

```bash
ssh sid-home 'docker ps --filter name=tarjuman-web'
ssh sid-home 'curl -I http://127.0.0.1:3600'
ssh sid-home 'curl -s http://127.0.0.1:3600/api/health'
curl -I https://tarjuman.sidalikharef.cc
```

## Notes

- Keep all existing ingress entries unchanged.
- Do not expose the private repository or AI/API services.
- The website advertises “Coming soon / In active development / Free to use at launch”; all download buttons are disabled.
