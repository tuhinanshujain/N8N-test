# Travnet Infrastructure

Complete Kubernetes infrastructure for Travnet multi-tenant travel SaaS platform.

## Architecture Overview

- **Namespaces**: `travnet-system`, `travnet-app`, `travnet-blockchain`
- **Vault**: Free OSS version for secrets management
- **Postgres**: Stateful database for application data
- **Redis**: Caching and session management
- **Kong**: API Gateway with rate limiting and auth
- **Web App**: React/Vite frontend (admin panel)
- **API Service**: Express/Prisma backend
- **Fabric Adapter**: Hyperledger Fabric blockchain integration

## Resource Usage

Extremely minimal but production-ready:
- Total CPU requests: ~4 cores
- Total Memory requests: ~4GB
- Scales automatically with HPA

## Deployment Order

```bash
# 1. Create namespaces and quotas
kubectl apply -f k8s/namespaces.yaml
kubectl apply -f k8s/resource-quotas.yaml

# 2. Deploy infrastructure services
kubectl apply -f k8s/vault/
kubectl apply -f k8s/postgres/
kubectl apply -f k8s/redis/

# 3. Deploy application services
kubectl apply -f k8s/web-app/
kubectl apply -f k8s/api-service/
kubectl apply -f k8s/fabric-adapter/

# 4. Deploy API gateway
kubectl apply -f k8s/kong/
```

## Next Steps

1. **Vault Init**: Initialize Vault and configure policies
2. **Kong Auth**: Configure Kong for multi-tenant routing
3. **Database Migration**: Run Prisma migrations
4. **Fabric Setup**: Deploy chaincode and configure channels
5. **CI/CD**: Setup automated deployments

## Environment Variables

Required secrets (store in Vault):
- `DATABASE_URL`: Postgres connection string
- `REDIS_URL`: Redis connection string
- `JWT_SECRET`: JWT signing secret
- `JWT_REFRESH_SECRET`: JWT refresh token secret
- `FRONTEND_ORIGIN`: CORS allowed origins

## Monitoring

- Health checks: `/health` endpoint on all services
- Metrics: Prometheus-compatible endpoints
- Logs: Centralized via Kubernetes logging
