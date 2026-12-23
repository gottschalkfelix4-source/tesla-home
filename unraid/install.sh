#!/bin/bash
# unRAID installer for Tesla Home.
set -euo pipefail

REPO="gottschalkfelix4-source/tesla-home"
BRANCH="main"
IMAGE="tesla-home:latest"
TEMPLATE_URL="https://raw.githubusercontent.com/${REPO}/${BRANCH}/unraid/tesla-home.xml"
TEMPLATE_DIR="/boot/config/plugins/dockerMan/templates-user"
TEMPLATE_FILE="${TEMPLATE_DIR}/my-tesla-home.xml"

if [ "$(id -u)" -ne 0 ]; then
  echo "Bitte als root auf unRAID ausführen." >&2
  exit 1
fi

if [ ! -d /boot/config ]; then
  echo "Das sieht nicht nach unRAID aus (/boot/config fehlt)." >&2
  exit 1
fi

tmpdir="$(mktemp -d)"
trap 'rm -rf "${tmpdir}"' EXIT

echo "==> Lade Template ..."
curl -fsSL --retry 3 "${TEMPLATE_URL}" -o "${tmpdir}/tesla-home.xml"

echo "==> Baue Image ${IMAGE} ..."
mkdir -p "${tmpdir}/src"
curl -fsSL --retry 3 "https://github.com/${REPO}/archive/refs/heads/${BRANCH}.tar.gz" \
  | tar -xz -C "${tmpdir}/src" --strip-components=1
docker build -t "${IMAGE}" "${tmpdir}/src"

echo "==> Installiere unRAID-Template ..."
mkdir -p "${TEMPLATE_DIR}"
cp "${tmpdir}/tesla-home.xml" "${TEMPLATE_FILE}"
chmod 0644 "${TEMPLATE_FILE}"

echo
echo "Fertig. Template: ${TEMPLATE_FILE}"
echo "Danach: Docker -> Add Container -> Tesla-Home"
echo "WebUI: http://<unraid-ip>:8787"
