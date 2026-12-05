#!/bin/bash
# Пример выгрузки с локальной машины после npm run build.
# Использование:
#   chmod +x deploy/upload.example.sh
#   SERVER=root@YOUR_IP ./deploy/upload.example.sh

set -euo pipefail

SERVER="${SERVER:?Укажите SERVER, например root@1.2.3.4}"
REMOTE_DIR="${REMOTE_DIR:-/var/www/save-client}"
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

if [ ! -f "$ROOT_DIR/dist/index.html" ]; then
  echo "Сначала выполните: npm run build"
  exit 1
fi

ssh "$SERVER" "mkdir -p '$REMOTE_DIR'"

rsync -avz --delete \
  "$ROOT_DIR/dist/" \
  "$SERVER:$REMOTE_DIR/"

scp \
  "$ROOT_DIR/server.js" \
  "$ROOT_DIR/package.json" \
  "$ROOT_DIR/package-lock.json" \
  "$ROOT_DIR/deploy/ecosystem.config.cjs" \
  "$SERVER:$REMOTE_DIR/"

echo "Файлы загружены. На сервере:"
echo "  cd $REMOTE_DIR && npm install --omit=dev && pm2 start ecosystem.config.cjs"
