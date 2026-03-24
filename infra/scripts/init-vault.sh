#!/bin/bash

set -e

echo "🔐 Initializing Vault"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get Vault pod name
VAULT_POD=$(kubectl get pods -n travnet-system -l app=vault -o jsonpath='{.items[0].metadata.name}')

echo -e "${BLUE}📦 Vault pod: ${VAULT_POD}${NC}"

# Initialize Vault
echo -e "${BLUE}🔧 Initializing Vault...${NC}"
INIT_OUTPUT=$(kubectl exec -n travnet-system $VAULT_POD -- vault operator init -key-shares=1 -key-threshold=1 -format=json)

# Extract keys
UNSEAL_KEY=$(echo $INIT_OUTPUT | jq -r '.unseal_keys_b64[0]')
ROOT_TOKEN=$(echo $INIT_OUTPUT | jq -r '.root_token')

echo -e "${YELLOW}⚠️  IMPORTANT: Save these credentials securely!${NC}"
echo ""
echo "Unseal Key: $UNSEAL_KEY"
echo "Root Token: $ROOT_TOKEN"
echo ""

# Unseal Vault
echo -e "${BLUE}🔓 Unsealing Vault...${NC}"
kubectl exec -n travnet-system $VAULT_POD -- vault operator unseal $UNSEAL_KEY

# Login to Vault
echo -e "${BLUE}🔑 Logging in to Vault...${NC}"
kubectl exec -n travnet-system $VAULT_POD -- vault login $ROOT_TOKEN

# Enable KV secrets engine
echo -e "${BLUE}📝 Enabling KV secrets engine...${NC}"
kubectl exec -n travnet-system $VAULT_POD -- vault secrets enable -path=secret kv-v2

# Create secrets
echo -e "${BLUE}🔐 Creating application secrets...${NC}"
kubectl exec -n travnet-system $VAULT_POD -- vault kv put secret/travnet/database \
  url="postgresql://travnetuser:CHANGE_ME@postgres.travnet-system.svc.cluster.local:5432/travnet"

kubectl exec -n travnet-system $VAULT_POD -- vault kv put secret/travnet/redis \
  url="redis://:CHANGE_ME@redis.travnet-system.svc.cluster.local:6379/0"

kubectl exec -n travnet-system $VAULT_POD -- vault kv put secret/travnet/jwt \
  secret="CHANGE_ME_JWT_SECRET" \
  refresh_secret="CHANGE_ME_JWT_REFRESH_SECRET"

echo -e "${GREEN}✅ Vault initialized successfully!${NC}"
echo ""
echo -e "${YELLOW}⚠️  Remember to:${NC}"
echo "  1. Save the unseal key and root token in a secure location"
echo "  2. Update the CHANGE_ME values in Vault secrets"
echo "  3. Configure Vault policies for application access"
