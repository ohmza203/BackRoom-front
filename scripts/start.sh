#!/bin/sh
set -e

echo "🚀 Starting BackRoom Frontend..."

# Set default values if not provided
export API_BASE_URL=${API_BASE_URL:-http://localhost:8080}
export VITE_API_URL=${API_BASE_URL}
export VITE_APP_NAME=${VITE_APP_NAME:-BackRoom}

echo "🔧 Configuration:"
echo "  API URL: $VITE_API_URL"
echo "  App Name: $VITE_APP_NAME"

# Process nginx configuration template
echo "📝 Processing nginx configuration..."
envsubst '${VITE_API_URL}' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf

echo "✅ Frontend configuration completed"

# Start nginx
echo "🎯 Starting nginx..."
exec nginx -g "daemon off;"
