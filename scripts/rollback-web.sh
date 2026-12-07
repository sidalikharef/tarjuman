#!/usr/bin/env bash
set -euo pipefail

HOST="${TARJUMAN_DEPLOY_HOST:-sid-home}"
REMOTE_DIR="${TARJUMAN_DEPLOY_DIR:-~/deployments/tarjuman}"
SITE_URL="${NEXT_PUBLIC_SITE_URL:-https://tarjuman.sidalikharef.cc}"
BIND="${TARJUMAN_WEB_BIND:-127.0.0.1:3600}"
PORT="${TARJUMAN_WEB_PORT:-3600}"

PREV="$(ssh "${HOST}" "cat ${REMOTE_DIR}/previous-image.txt 2>/dev/null || true")"
if [ -z "${PREV}" ]; then
  echo "No previous image recorded in ${REMOTE_DIR}/previous-image.txt" >&2
  exit 1
fi

echo "==> Rolling back to ${PREV}"
ssh "${HOST}" "cd ${REMOTE_DIR} && TARJUMAN_WEB_IMAGE='${PREV}' TARJUMAN_WEB_BIND='${BIND}' NEXT_PUBLIC_SITE_URL='${SITE_URL}' docker compose -p tarjuman-web -f infra/docker/compose.web.yml up -d"
ssh "${HOST}" "curl -fsS http://127.0.0.1:${PORT}/api/health"
echo "==> Rolled back to ${PREV}"
