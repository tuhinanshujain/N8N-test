#!/bin/bash

set -e

echo "🏗️  Building Docker images for Travnet"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get the root directory
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

echo "📁 Building from root: $ROOT_DIR"

# Build Web App (Admin) - from app directory
echo -e "${BLUE}🌐 Building Web App image...${NC}"
cd "$ROOT_DIR/apps/admin"
docker build -t travnet/admin:latest .

# Build API Service - from app directory
echo -e "${BLUE}🔧 Building API Service image...${NC}"
cd "$ROOT_DIR/apps/api-service"
docker build -t travnet/api-service:latest .

# Build Fabric Adapter - from app directory
echo -e "${BLUE}⛓️  Building Fabric Adapter image...${NC}"
cd "$ROOT_DIR/apps/fabric-adapter"
docker build -t travnet/fabric-adapter:latest .

echo -e "${GREEN}✅ All images built successfully!${NC}"
echo ""
echo "📦 Built images:"
echo "  - travnet/admin:latest"
echo "  - travnet/api-service:latest"
echo "  - travnet/fabric-adapter:latest"
echo ""
echo "💡 To push to a registry:"
echo "  docker tag travnet/admin:latest <registry>/travnet/admin:latest"
echo "  docker push <registry>/travnet/admin:latest"
