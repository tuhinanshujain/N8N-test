# Travnet Deployment Guide

Complete guide for deploying Travnet to Kubernetes.

## Prerequisites

- Kubernetes cluster (1.24+)
- kubectl configured
- Docker installed
- 4GB+ RAM available
- 4+ CPU cores available

## Quick Start

### 1. Build Docker Images

```bash
cd infra/scripts
chmod +x *.sh
./build-images.sh
```

### 2. Deploy Infrastructure

```bash
./deploy.sh
```

### 3. Initialize Vault

```bash
./init-vault.sh
```

**IMPORTANT**: Save the Vault unseal key and root token securely!

### 4. Update Secrets

Update the placeholder secrets in Kubernetes:

```bash
# Update Postgres password
kubectl edit secret postgres-secret -n travnet-system

# Update Redis password
8888
kubectl edit secret redis-secret -n travnet-system

# Update application secrets
kubectl edit secret app-secrets -n travnet-app
```

### 5. Verify Deployment

```bash
# Check all pods are running
kubectl get pods -n travnet-system
kubectl get pods -n travnet-app
kubectl get pods -n travnet-blockchain

# Check services
kubectl get svc -n travnet-system
kubectl get svc -n travnet-app

# Get Kong LoadBalancer IP
kubectl get svc kong-proxy -n travnet-system
```

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Kong API Gateway                      │
│                  (LoadBalancer: 80)                      │
└────────────┬────────────────────────────────────────────┘
             │
             ├─────────────────────────────────────────────┐
             │                                             │
    ┌────────▼────────┐                          ┌────────▼────────┐
    │    Web App      │                          │   API Service   │
    │  (React/Vite)   │                          │ (Express/Prisma)│
    │   Port: 3000    │                          │   Port: 4000    │
    │  Replicas: 2-10 │                          │  Replicas: 2-15 │
    └─────────────────┘                          └────────┬────────┘
                                                          │
                                                          │
                                    ┌─────────────────────┼─────────────────────┐
                                    │                     │                     │
                           ┌────────▼────────┐   ┌───────▼───────┐   ┌────────▼────────┐
                           │    Postgres     │   │     Redis     │   │ Fabric Adapter  │
                           │   Port: 5432    │   │   Port: 6379  │   │   Port: 7000    │
                           │   StatefulSet   │   │  Deployment   │   │   Replicas: 1   │
                           └─────────────────┘   └───────────────┘   └─────────────────┘
```

## Resource Allocation

### Minimal Configuration (Current)

| Service | CPU Request | CPU Limit | Memory Request | Memory Limit | Replicas |
|---------|-------------|-----------|----------------|--------------|----------|
| Web App | 50m | 200m | 64Mi | 128Mi | 2-10 (HPA) |
| API Service | 75m | 300m | 128Mi | 256Mi | 2-15 (HPA) |
| Fabric Adapter | 50m | 200m | 64Mi | 128Mi | 1 |
| Postgres | 100m | 400m | 256Mi | 512Mi | 1 |
| Redis | 25m | 100m | 64Mi | 128Mi | 1 |
| Kong | 50m | 200m | 128Mi | 256Mi | 2 |
| Vault | 50m | 200m | 128Mi | 256Mi | 1 |

**Total**: ~400m CPU, ~800Mi Memory (minimum)

### Scaling

- **Web App**: Auto-scales 2-10 pods based on CPU (70%) and Memory (80%)
- **API Service**: Auto-scales 2-15 pods based on CPU (70%) and Memory (80%)
- **Other services**: Manual scaling as needed

## Environment Variables

### API Service

Required environment variables (stored in `app-secrets`):

```yaml
DATABASE_URL: postgresql://user:pass@postgres.travnet-system.svc.cluster.local:5432/travnet
REDIS_URL: redis://:pass@redis.travnet-system.svc.cluster.local:6379/0
JWT_SECRET: your-jwt-secret
JWT_REFRESH_SECRET: your-jwt-refresh-secret
JWT_ACCESS_EXPIRES: 15m
JWT_REFRESH_EXPIRES: 7d
FRONTEND_ORIGIN: http://web-app.travnet-app.svc.cluster.local
```

### Web App

```yaml
VITE_API_URL: http://api-service.travnet-app.svc.cluster.local
NODE_ENV: production
```

## Database Migration

Migrations run automatically via init container in API Service deployment.

Manual migration:

```bash
# Get API Service pod
API_POD=$(kubectl get pods -n travnet-app -l app=api-service -o jsonpath='{.items[0].metadata.name}')

# Run migration
kubectl exec -n travnet-app $API_POD -- npx prisma migrate deploy
```

## Monitoring

### Health Checks

All services expose `/health` endpoints:

```bash
# API Service
kubectl port-forward -n travnet-app svc/api-service 4000:80
curl http://localhost:4000/health

# Web App
kubectl port-forward -n travnet-app svc/web-app 3000:80
curl http://localhost:3000/health
```

### Logs

```bash
# API Service logs
kubectl logs -n travnet-app -l app=api-service -f

# Web App logs
kubectl logs -n travnet-app -l app=web-app -f

# Postgres logs
kubectl logs -n travnet-system -l app=postgres -f
```

### Metrics

```bash
# Pod resource usage
kubectl top pods -n travnet-app
kubectl top pods -n travnet-system

# Node resource usage
kubectl top nodes
```

## Troubleshooting

### Pods not starting

```bash
# Check pod status
kubectl describe pod <pod-name> -n <namespace>

# Check events
kubectl get events -n <namespace> --sort-by='.lastTimestamp'
```

### Database connection issues

```bash
# Test Postgres connection
kubectl run -it --rm debug --image=postgres:15-alpine --restart=Never -n travnet-system -- \
  psql postgresql://travnetuser:password@postgres.travnet-system.svc.cluster.local:5432/travnet
```

### Redis connection issues

```bash
# Test Redis connection
kubectl run -it --rm debug --image=redis:7-alpine --restart=Never -n travnet-system -- \
  redis-cli -h redis.travnet-system.svc.cluster.local -a password ping
```

### API Service not responding

```bash
# Check if migrations ran
kubectl logs -n travnet-app -l app=api-service -c prisma-migrate

# Check application logs
kubectl logs -n travnet-app -l app=api-service -c api-service -f
```

## Backup & Restore

### Postgres Backup

```bash
# Create backup
kubectl exec -n travnet-system postgres-0 -- pg_dump -U travnetuser travnet > backup.sql

# Restore backup
kubectl exec -i -n travnet-system postgres-0 -- psql -U travnetuser travnet < backup.sql
```

### Vault Backup

```bash
# Backup Vault data
kubectl cp travnet-system/vault-0:/vault/data ./vault-backup
```

## Cleanup

To remove all Travnet resources:

```bash
./cleanup.sh
```

## Next Steps

1. **Configure Vault Policies**: Set up fine-grained access control
2. **Setup Kong Authentication**: Add JWT validation and multi-tenancy
3. **Deploy Fabric Network**: Configure Hyperledger Fabric blockchain
4. **Setup CI/CD**: Automate deployments with GitHub Actions
5. **Configure Monitoring**: Add Prometheus and Grafana
6. **Setup Ingress**: Configure domain and SSL certificates
