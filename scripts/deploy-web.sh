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

echo "==> Building ${IMAGE}"
docker build -f apps/web/Dockerfile --build-arg "NEXT_PUBLIC_SITE_URL=${SITE_URL}" -t "${IMAGE}" .

echo "==> Preparing remote ${HOST}:${REMOTE_DIR}"
ssh "${HOST}" "mkdir -p ${REMOTE_DIR}/infra/docker"

echo "==> Copying compose file"
scp infra/docker/compose.web.yml "${HOST}:${REMOTE_DIR}/infra/docker/compose.web.yml"

echo "==> Transferring image"
docker save "${IMAGE}" | gzip > "${ARCHIVE}"
scp "${ARCHIVE}" "${HOST}:/tmp/$(basename "${ARCHIVE}")"
ssh "${HOST}" "gunzip -c /tmp/$(basename "${ARCHIVE}") | docker load && rm -f /tmp/$(basename "${ARCHIVE}")"
rm -f "${ARCHIVE}"

echo "==> Recording previous image"
PREV="$(ssh "${HOST}" "docker inspect -f '{{.Config.Image}}' tarjuman-web 2>/dev/null || true")"
ssh "${HOST}" "mkdir -p ${REMOTE_DIR} && printf '%s\n' '${PREV}' > ${REMOTE_DIR}/previous-image.txt && printf '%s\n' '${IMAGE}' > ${REMOTE_DIR}/current-image.txt"

echo "==> Starting container"
ssh "${HOST}" "cd ${REMOTE_DIR} && TARJUMAN_WEB_IMAGE='${IMAGE}' TARJUMAN_WEB_BIND='${BIND}' NEXT_PUBLIC_SITE_URL='${SITE_URL}' docker compose -p tarjuman-web -f infra/docker/compose.web.yml up -d"

echo "==> Health check"
ssh "${HOST}" "curl -fsS http://127.0.0.1:${PORT}/api/health"

echo "==> Deployed ${IMAGE}"
echo "Public URL: ${SITE_URL}"
