#!/bin/sh
: "${API_BASE_URL:?API_BASE_URL is required}"

# Export for envsubst
export VITE_API_URL="${API_BASE_URL}"

# Render nginx config from template using envsubst
envsubst '${VITE_API_URL}' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf
exec "$@"
