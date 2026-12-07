#!/usr/bin/env bash
set -euo pipefail

HOST="${TARJUMAN_DEPLOY_HOST:-sid-home}"
REMOTE_DIR="${TARJUMAN_DEPLOY_DIR:-~/deployments/tarjuman}"
SITE_URL="${NEXT_PUBLIC_SITE_URL:-https://tarjuman.sidalikharef.cc}"
BIND="${TARJUMAN_WEB_BIND:-127.0.0.1:3600}"
PORT="${TARJUMAN_WEB_PORT:-3600}"
COMMIT="$(git rev-parse --short HEAD)"
IMAGE="tarjuman-web:${COMMIT}"
ARCHIVE="/tmp/${IMAGE/:/-}.tar.gz"
LOCK="/tmp/tarjuman-web-deploy.lock"
STAGE="${1:-all}"

log() { printf '==> [%s] %s\n' "$(date -u +%H:%M:%S)" "$*"; }
die() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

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

remote() { ssh -o BatchMode=yes -o ConnectTimeout=10 "$HOST" "$@"; }

build_image() {
  log "build: ${IMAGE}"
  docker build --progress=plain -f apps/web/Dockerfile --build-arg "NEXT_PUBLIC_SITE_URL=${SITE_URL}" -t "${IMAGE}" .
  log "build: done"
}

transfer_image() {
  log "transfer: preparing remote ${HOST}:${REMOTE_DIR}"
  remote "mkdir -p ${REMOTE_DIR}/infra/docker /tmp"
  scp -q infra/docker/compose.web.yml "${HOST}:${REMOTE_DIR}/infra/docker/compose.web.yml"
  log "transfer: saving image archive ${ARCHIVE}"
  rm -f "$ARCHIVE"
  docker save "${IMAGE}" | gzip -1 > "${ARCHIVE}"
  ls -lh "$ARCHIVE"
  log "transfer: copying archive"
  scp -C "${ARCHIVE}" "${HOST}:/tmp/$(basename "${ARCHIVE}")"
  log "transfer: loading image on remote"
  remote "gunzip -c /tmp/$(basename "${ARCHIVE}") | docker load && rm -f /tmp/$(basename "${ARCHIVE}")"
  rm -f "${ARCHIVE}"
  log "transfer: done"
}

deploy_container() {
  log "deploy: recording previous image"
  PREV="$(remote "docker inspect -f '{{.Config.Image}}' tarjuman-web 2>/dev/null || true")"
  remote "mkdir -p ${REMOTE_DIR} && printf '%s\n' '${PREV}' > ${REMOTE_DIR}/previous-image.txt && printf '%s\n' '${IMAGE}' > ${REMOTE_DIR}/current-image.txt"
  log "deploy: starting ${IMAGE} (prev=${PREV:-none})"
  remote "cd ${REMOTE_DIR} && TARJUMAN_WEB_IMAGE='${IMAGE}' TARJUMAN_WEB_BIND='${BIND}' NEXT_PUBLIC_SITE_URL='${SITE_URL}' docker compose -p tarjuman-web -f infra/docker/compose.web.yml up -d"
  log "deploy: container started"
}

verify_health() {
  log "verify: container status"
  remote "docker ps --filter name=tarjuman-web --format '{{.Names}} {{.Status}} {{.Image}}'"
  log "verify: waiting for health"
  ok=0
  for i in $(seq 1 30); do
    if remote "curl -fsS http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then ok=1; break; fi
    sleep 2
  done
  [ "$ok" = "1" ] || {
    log "verify: health check failed, rolling back"
    PREV="$(remote "cat ${REMOTE_DIR}/previous-image.txt 2>/dev/null || true")"
    if [ -n "$PREV" ]; then
      remote "cd ${REMOTE_DIR} && TARJUMAN_WEB_IMAGE='${PREV}' TARJUMAN_WEB_BIND='${BIND}' NEXT_PUBLIC_SITE_URL='${SITE_URL}' docker compose -p tarjuman-web -f infra/docker/compose.web.yml up -d" || true
    fi
    remote "docker logs --tail 80 tarjuman-web || true" || true
    die "health check failed for ${IMAGE}"
  }
  remote "curl -fsS http://127.0.0.1:${PORT}/api/health"
  log "verify: image tag"
  remote "docker inspect -f '{{.Config.Image}}' tarjuman-web"
  log "verify: public routes (server-side)"
  remote "for p in /en /fr /ar /it /zh-cn /en/features /en/downloads /ar/downloads; do code=\$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:${PORT}\$p); echo \"\$code \$p\"; done"
  log "verify: done"
}

case "$STAGE" in
  build) acquire_lock; build_image ;;
  transfer) acquire_lock; transfer_image ;;
  deploy) acquire_lock; deploy_container ;;
  verify) verify_health ;;
  all) acquire_lock; build_image; transfer_image; deploy_container; verify_health ;;
  *) die "unknown stage: $STAGE (use build|transfer|deploy|verify|all)" ;;
esac

log "complete: ${IMAGE} ${SITE_URL}"
