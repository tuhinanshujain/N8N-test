#!/bin/bash

set -e

echo "🚀 Deploying Travnet Infrastructure to Kubernetes"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get the infra directory (convert to Windows path if needed)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INFRA_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

# Convert to Windows path for kubectl on Windows
if [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
    INFRA_DIR=$(cygpath -w "$INFRA_DIR" | sed 's/\\/\//g')
fi

echo "Using infra directory: $INFRA_DIR"

# Step 1: Create namespaces
echo -e "${BLUE}� Creating namespaces...${NC}"
kubectl apply -f "$INFRA_DIR/k8s/namespaces.yaml"

# Step 2: Apply resource quotas
echo -e "${BLUE}📊 Applying resource quotas...${NC}"
kubectl apply -f "$INFRA_DIR/k8s/resource-quotas.yaml"

# Step 3: Deploy Vault
echo -e "${BLUE}🔐 Deploying Vault...${NC}"
kubectl apply -f "$INFRA_DIR/k8s/vault/configmap.yaml"
kubectl apply -f "$INFRA_DIR/k8s/vault/statefulset.yaml"
kubectl apply -f "$INFRA_DIR/k8s/vault/service.yaml"

# Wait for Vault to be ready
echo "⏳ Waiting for Vault to be ready..."
kubectl wait --for=condition=ready pod -l app=vault -n travnet-system --timeout=120s || true

# Step 4: Deploy Postgres
echo -e "${BLUE}� Deploying Postgres...${NC}"
kubectl apply -f "$INFRA_DIR/k8s/postgres/secret.yaml"
kubectl apply -f "$INFRA_DIR/k8s/postgres/statefulset.yaml"
kubectl apply -f "$INFRA_DIR/k8s/postgres/service.yaml"

# Wait for Postgres to be ready
echo "⏳ Waiting for Postgres to be ready..."
kubectl wait --for=condition=ready pod -l app=postgres -n travnet-system --timeout=120s || true

# Step 5: Deploy Redis
echo -e "${BLUE}� Deploying Redis...${NC}"
kubectl apply -f "$INFRA_DIR/k8s/redis/secret.yaml"
kubectl apply -f "$INFRA_DIR/k8s/redis/deployment.yaml"
kubectl apply -f "$INFRA_DIR/k8s/redis/service.yaml"

# Wait for Redis to be ready
echo "⏳ Waiting for Redis to be ready..."
kubectl wait --for=condition=ready pod -l app=redis -n travnet-system --timeout=120s || true

# Step 6: Deploy application secrets
echo -e "${BLUE}🔑 Creating application secrets...${NC}"
kubectl apply -f "$INFRA_DIR/k8s/api-service/secret.yaml"

# Step 7: Deploy API Service
echo -e "${BLUE}🔧 Deploying API Service...${NC}"
kubectl apply -f "$INFRA_DIR/k8s/api-service/deployment.yaml"
kubectl apply -f "$INFRA_DIR/k8s/api-service/service.yaml"
kubectl apply -f "$INFRA_DIR/k8s/api-service/hpa.yaml"

# Wait for API Service to be ready
echo "⏳ Waiting for API Service to be ready..."
kubectl wait --for=condition=ready pod -l app=api-service -n travnet-app --timeout=180s || true

# Step 8: Deploy Web App
echo -e "${BLUE}🌐 Deploying Web App...${NC}"
kubectl apply -f "$INFRA_DIR/k8s/web-app/deployment.yaml"
kubectl apply -f "$INFRA_DIR/k8s/web-app/service.yaml"
kubectl apply -f "$INFRA_DIR/k8s/web-app/hpa.yaml"

# Wait for Web App to be ready
echo "⏳ Waiting for Web App to be ready..."
kubectl wait --for=condition=ready pod -l app=web-app -n travnet-app --timeout=120s || true

# Step 9: Deploy Fabric Adapter
echo -e "${BLUE}⛓️  Deploying Fabric Adapter...${NC}"
kubectl apply -f "$INFRA_DIR/k8s/fabric-adapter/deployment.yaml"
kubectl apply -f "$INFRA_DIR/k8s/fabric-adapter/service.yaml"

# Step 10: Deploy Kong
echo -e "${BLUE}🦍 Deploying Kong API Gateway...${NC}"
kubectl apply -f "$INFRA_DIR/k8s/kong/configmap.yaml"
kubectl apply -f "$INFRA_DIR/k8s/kong/deployment.yaml"
kubectl apply -f "$INFRA_DIR/k8s/kong/service.yaml"

# Wait for Kong to be ready
echo "⏳ Waiting for Kong to be ready..."
kubectl wait --for=condition=ready pod -l app=kong -n travnet-system --timeout=120s || true

echo -e "${GREEN}✅ Deployment complete!${NC}"
echo ""
echo "� Deployment Summary:"
echo "  - Namespaces: travnet-system, travnet-app, travnet-blockchain"
echo "  - Infrastructure: Vault, Postgres, Redis"
echo "  - Applications: Web App, API Service, Fabric Adapter"
echo "  - Gateway: Kong"
echo ""
echo "�🔍 Check status with:"
echo "  kubectl get pods -n travnet-system"
echo "  kubectl get pods -n travnet-app"
echo "  kubectl get pods -n travnet-blockchain"
echo ""
echo "🌐 Get Kong LoadBalancer IP:"
echo "  kubectl get svc kong-proxy -n travnet-system"
