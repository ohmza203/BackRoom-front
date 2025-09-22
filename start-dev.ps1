Write-Host "?? Starting BackRoom Frontend Development Environment..." -ForegroundColor Green

# Stop any existing containers
Write-Host "Stopping existing containers..." -ForegroundColor Yellow
docker-compose -f docker-compose.dev.yml down

# Build and start services
Write-Host "Building and starting services..." -ForegroundColor Yellow
docker-compose -f docker-compose.dev.yml up -d --build

# Show status
Write-Host ""
Write-Host "? Frontend service started:" -ForegroundColor Green
docker-compose -f docker-compose.dev.yml ps

Write-Host ""
Write-Host "?? Frontend App: http://localhost" -ForegroundColor Cyan
Write-Host ""
Write-Host "?? View logs: docker-compose -f docker-compose.dev.yml logs -f" -ForegroundColor Gray
Write-Host "?? Stop services: docker-compose -f docker-compose.dev.yml down" -ForegroundColor Gray
