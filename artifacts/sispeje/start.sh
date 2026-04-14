#!/bin/bash
# Start SISPEJE CI4 application
PORT=${PORT:-8099}
cd "$(dirname "$0")"

# Set baseURL dynamically for the environment
# App is served at the domain root (no subfolder prefix in Replit)
if [ -n "$REPLIT_DEV_DOMAIN" ]; then
    BASE_URL="https://${REPLIT_DEV_DOMAIN}/"
else
    BASE_URL="http://localhost:${PORT}/"
fi

# Update .env with current baseURL
sed -i "s|app.baseURL = .*|app.baseURL = '${BASE_URL}'|" .env

echo "Starting SISPEJE on port $PORT (baseURL: $BASE_URL)"
php -S "0.0.0.0:${PORT}" -t public/ public/index.php
