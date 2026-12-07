#!/usr/bin/env bash
set -euo pipefail

HOST="${TARJUMAN_DEPLOY_HOST:-sid-home}"
REMOTE_DIR="${TARJUMAN_DEPLOY_DIR:-~/deployments/tarjuman-production}"
BIND_API="${TARJUMAN_API_BIND:-127.0.0.1:3601}"
PORT_API="${TARJUMAN_API_PORT:-3601}"
PUBLIC_API_URL="${TARJUMAN_API_PUBLIC_BASE_URL:-https://api-tarjuman.sidalikharef.cc}"
COMMIT="$(git rev-parse --short HEAD)"
API_IMAGE="tarjuman-api:${COMMIT}"
ADMIN_IMAGE="tarjuman-admin:${COMMIT}"
ARCHIVE="/tmp/tarjuman-api-${COMMIT}.tar.gz"
ADMIN_ARCHIVE="/tmp/tarjuman-admin-${COMMIT}.tar.gz"
LOCK="/tmp/tarjuman-production-deploy.lock"
STAGE="${1:-all}"

log() { printf '==> [%s] %s\n' "$(date -u +%H:%M:%S)" "$*"; }
die() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }
remote() { ssh -o BatchMode=yes -o ConnectTimeout=10 "$HOST" "$@"; }

acquire_lock() {
  if command -v flock >/dev/null 2>&1; then
    exec 9>"$LOCK"
    flock -n 9 || die "another deployment is running ($LOCK)"
  else
    [ ! -f "$LOCK" ] || die "another deployment may be running ($LOCK)"
    echo $$ > "$LOCK"
    trap 'rm -f "$LOCK"' EXIT
  fi
}

build_image() {
  log "build: ${API_IMAGE}"
  docker build --progress=plain -f apps/api/Dockerfile -t "${API_IMAGE}" .
  log "build: ${ADMIN_IMAGE}"
  docker build --progress=plain -f apps/admin/Dockerfile --build-arg NEXT_PUBLIC_TARJUMAN_API_BASE="${PUBLIC_API_URL}" -t "${ADMIN_IMAGE}" apps/admin
  log "build: done"
}

transfer_image() {
  log "transfer: remote dir"
  remote "mkdir -p ${REMOTE_DIR}/infra/docker ${REMOTE_DIR}/backups"
  scp -q infra/docker/compose.production.yml "${HOST}:${REMOTE_DIR}/infra/docker/compose.production.yml"
  log "transfer: save/load images"
  rm -f "$ARCHIVE" "$ADMIN_ARCHIVE"
  docker save "${API_IMAGE}" | gzip -1 > "$ARCHIVE"
  docker save "${ADMIN_IMAGE}" | gzip -1 > "$ADMIN_ARCHIVE"
  ls -lh "$ARCHIVE" "$ADMIN_ARCHIVE"
  scp -C "$ARCHIVE" "${HOST}:/tmp/$(basename "$ARCHIVE")"
  scp -C "$ADMIN_ARCHIVE" "${HOST}:/tmp/$(basename "$ADMIN_ARCHIVE")"
  remote "gunzip -c /tmp/$(basename "$ARCHIVE") | docker load && rm -f /tmp/$(basename "$ARCHIVE")"
  remote "gunzip -c /tmp/$(basename "$ADMIN_ARCHIVE") | docker load && rm -f /tmp/$(basename "$ADMIN_ARCHIVE")"
  rm -f "$ARCHIVE" "$ADMIN_ARCHIVE"
  log "transfer: done"
}

ensure_env() {
  log "deploy: ensuring .env.production exists"
  remote "cd ${REMOTE_DIR} && if [ ! -f .env.production ]; then \
    POSTGRES_PASSWORD=\$(python3 -c \"import secrets; print(secrets.token_urlsafe(24))\"); \
    JWT_SECRET=\$(python3 -c \"import secrets; print(secrets.token_urlsafe(48))\"); \
    cat > .env.production <<EOF
POSTGRES_DB=tarjuman
POSTGRES_USER=tarjuman
POSTGRES_PASSWORD=\$POSTGRES_PASSWORD
TARJUMAN_API_JWT_SECRET=\$JWT_SECRET
TARJUMAN_API_AUTH_MODE=strict
TARJUMAN_API_DEFAULT_WORKSPACE=default
TARJUMAN_API_RATE_LIMIT_PER_MINUTE=120
TARJUMAN_API_JOB_TIME_LIMIT_SECONDS=600
TARJUMAN_API_STORAGE_BUCKET=tarjuman-recordings
TARJUMAN_API_PUBLIC_BASE_URL=${PUBLIC_API_URL}
EOF
    chmod 600 .env.production; echo created; else echo exists; fi"
}

deploy_stack() {
  log "deploy: previous api image"
  PREV="$(remote "docker inspect -f '{{.Config.Image}}' tarjuman-production-api-1 2>/dev/null || true")"
  remote "cd ${REMOTE_DIR} && printf '%s\n' '${PREV}' > previous-api-image.txt && printf '%s\n' '${API_IMAGE}' > current-api-image.txt"
  log "deploy: compose up (no --remove-orphans)"
  remote "cd ${REMOTE_DIR} && TARJUMAN_API_IMAGE='${API_IMAGE}' TARJUMAN_ADMIN_IMAGE='${ADMIN_IMAGE}' TARJUMAN_API_BIND='${BIND_API}' TARJUMAN_ADMIN_BIND='127.0.0.1:3602' TARJUMAN_API_PUBLIC_BASE_URL='${PUBLIC_API_URL}' docker compose -p tarjuman-production -f infra/docker/compose.production.yml --env-file .env.production up -d"
  log "deploy: done"
}

verify_health() {
  log "verify: container status"
  remote "docker ps --filter name=tarjuman-production --format '{{.Names}} {{.Status}} {{.Image}}'"
  log "verify: api health"
  ok=0
  for i in $(seq 1 40); do
    if remote "curl -fsS http://127.0.0.1:${PORT_API}/health" >/dev/null 2>&1; then ok=1; break; fi
    sleep 3
  done
  [ "$ok" = "1" ] || { remote "docker logs --tail 120 tarjuman-production-api 2>&1 || true"; die "api health check failed"; }
  remote "curl -fsS http://127.0.0.1:${PORT_API}/health"
  log "verify: admin"
  admin_ok=0
  for i in $(seq 1 40); do
    if remote "curl -fsS http://127.0.0.1:3602/login >/dev/null 2>&1"; then admin_ok=1; break; fi
    sleep 3
  done
  [ "$admin_ok" = "1" ] || { remote "docker logs --tail 120 tarjuman-production-admin-1 2>&1 || true"; die "admin health check failed"; }
  remote "curl -fsSI http://127.0.0.1:3602/login | head -n 5"
  log "verify: ready"
  remote "curl -fsS http://127.0.0.1:${PORT_API}/ready" || true
  log "verify: api image"
  remote "docker inspect -f '{{.Config.Image}}' tarjuman-production-api-1"
}

case "$STAGE" in
  build) acquire_lock; build_image ;;
  transfer) acquire_lock; transfer_image ;;
  deploy) acquire_lock; ensure_env; deploy_stack ;;
  verify) verify_health ;;
  all) acquire_lock; build_image; transfer_image; ensure_env; deploy_stack; verify_health ;;
  *) die "unknown stage: $STAGE" ;;
esac

log "complete: ${API_IMAGE}"
