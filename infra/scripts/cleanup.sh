#!/bin/bash

set -e

echo "🧹 Cleaning up Travnet Infrastructure"

# Colors for output
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}⚠️  This will delete all Travnet resources from Kubernetes${NC}"
read -p "Are you sure? (yes/no): " -r
echo

if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]
then
    echo "Cleanup cancelled"
    exit 1
fi

# Delete Kong
echo -e "${RED}🦍 Deleting Kong...${NC}"
kubectl delete -f k8s/kong/ --ignore-not-found=true

# Delete Fabric Adapter
echo -e "${RED}⛓️  Deleting Fabric Adapter...${NC}"
kubectl delete -f k8s/fabric-adapter/ --ignore-not-found=true

# Delete Web App
echo -e "${RED}🌐 Deleting Web App...${NC}"
kubectl delete -f k8s/web-app/ --ignore-not-found=true

# Delete API Service
echo -e "${RED}🔧 Deleting API Service...${NC}"
kubectl delete -f k8s/api-service/ --ignore-not-found=true

# Delete Redis
echo -e "${RED}📮 Deleting Redis...${NC}"
kubectl delete -f k8s/redis/ --ignore-not-found=true

# Delete Postgres
echo -e "${RED}🐘 Deleting Postgres...${NC}"
kubectl delete -f k8s/postgres/ --ignore-not-found=true

# Delete Vault
echo -e "${RED}🔐 Deleting Vault...${NC}"
kubectl delete -f k8s/vault/ --ignore-not-found=true

# Delete resource quotas
echo -e "${RED}📊 Deleting resource quotas...${NC}"
kubectl delete -f k8s/resource-quotas.yaml --ignore-not-found=true

# Delete namespaces (this will delete everything in them)
echo -e "${RED}📦 Deleting namespaces...${NC}"
kubectl delete -f k8s/namespaces.yaml --ignore-not-found=true

echo "✅ Cleanup complete!"
