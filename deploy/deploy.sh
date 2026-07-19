#!/usr/bin/env bash
# Build the frontend and (re)start the backend under pm2 on an EC2 instance.
# Run this script on the server, from the repo root, after a `git pull`.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "==> Installing backend dependencies"
cd "$REPO_ROOT/backend"
npm ci --omit=dev

echo "==> Installing frontend dependencies and building"
cd "$REPO_ROOT/frontend"
npm ci
npm run build

echo "==> Restarting API with pm2"
cd "$REPO_ROOT/backend"
if pm2 describe shopsphere-api > /dev/null 2>&1; then
  pm2 restart shopsphere-api
else
  pm2 start start.js --name shopsphere-api
fi
pm2 save

echo "==> Done. Frontend build output is at frontend/dist — point nginx at it (see deploy/nginx.conf.example)."
