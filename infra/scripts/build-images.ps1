# Build Docker images for Travnet
Write-Host "🏗️  Building Docker images for Travnet" -ForegroundColor Blue

$ROOT_DIR = (Get-Item $PSScriptRoot).Parent.Parent.FullName

Write-Host "`n📁 Building from root: $ROOT_DIR" -ForegroundColor Cyan

# Build Web App (Admin) - from root with context
Write-Host "`n🌐 Building Web App image..." -ForegroundColor Blue
Set-Location $ROOT_DIR
docker build -f apps/admin/Dockerfile -t travnet/admin:latest .

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to build Web App image" -ForegroundColor Red
    exit 1
}

# Build API Service - from root with context
Write-Host "`n🔧 Building API Service image..." -ForegroundColor Blue
docker build -f apps/api-service/Dockerfile -t travnet/api-service:latest .

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to build API Service image" -ForegroundColor Red
    exit 1
}

# Build Fabric Adapter - from root with context
Write-Host "`n⛓️  Building Fabric Adapter image..." -ForegroundColor Blue
docker build -f apps/fabric-adapter/Dockerfile -t travnet/fabric-adapter:latest .

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to build Fabric Adapter image" -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ All images built successfully!" -ForegroundColor Green
Write-Host "`n📦 Built images:"
Write-Host "  - travnet/admin:latest"
Write-Host "  - travnet/api-service:latest"
Write-Host "  - travnet/fabric-adapter:latest"
Write-Host "`n💡 To push to a registry:"
Write-Host "  docker tag travnet/admin:latest <registry>/travnet/admin:latest"
Write-Host "  docker push <registry>/travnet/admin:latest"

Set-Location $PSScriptRoot
