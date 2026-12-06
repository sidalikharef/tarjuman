# Web deployment

## Production image

The website is a Next.js standalone app packaged with a multi-stage Docker build.

Files:
- `apps/web/Dockerfile`
- `infra/docker/compose.web.yml`
- `infra/docker/cloudflared.example.yml`
- `apps/web/app/api/health/route.ts`

Runtime properties:
- non-root user (`nextjs`)
- configurable port (`TARJUMAN_WEB_PORT`, default `3010`)
- health check (`/api/health`)
- restart policy (`unless-stopped`)
- standalone Next.js output with copied `.next/static` and `public`

## Local production run

```bash
docker build -f apps/web/Dockerfile -t tarjuman-web:local .
docker run --rm -p 3410:3000 tarjuman-web:local
```

Or with Compose:

```bash
docker compose -f infra/docker/compose.web.yml up --build -d
curl -f http://127.0.0.1:3010/api/health
docker compose -f infra/docker/compose.web.yml logs -f web
```

Stop:

```bash
docker compose -f infra/docker/compose.web.yml down
```

## Cloudflare Tunnel (no public DNS changes in repo)

1. Authenticate `cloudflared`.
2. Create a tunnel and credentials file.
3. Copy `infra/docker/cloudflared.example.yml` to a local untracked config and fill tunnel ID.
4. Point hostname to `http://web:3000` on the same Docker network.
5. Run cloudflared as a local service/container with the config.

Example:

```bash
cloudflared tunnel --config /path/to/cloudflared.yml run tarjuman-web
```

Do not commit tunnel credentials.

## Update / rollback

Update:

```bash
git pull
docker compose -f infra/docker/compose.web.yml up --build -d
```

Rollback:

```bash
git checkout <known-good-commit>
docker compose -f infra/docker/compose.web.yml up --build -d
```

For image-tag rollback, retag/pull the previous known-good image and run Compose with that tag.
