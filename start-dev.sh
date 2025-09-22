#!/bin/bash

echo "🚀 Starting BackRoom Frontend Development Environment..."

# Stop any existing containers
docker-compose -f docker-compose.dev.yml down

# Build and start services
docker-compose -f docker-compose.dev.yml up -d --build

# Show status
echo ""
echo "✅ Frontend service started:"
docker-compose -f docker-compose.dev.yml ps

echo ""
echo "🌐 Frontend App: http://localhost"
echo ""
echo "📋 View logs: docker-compose -f docker-compose.dev.yml logs -f"
echo "🛑 Stop services: docker-compose -f docker-compose.dev.yml down"
