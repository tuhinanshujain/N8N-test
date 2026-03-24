# Travnet - Getting Started Guide

Complete setup guide for deploying Travnet locally using Docker Desktop Kubernetes.

---

## Prerequisites

Before you start, ensure you have:

- **Docker Desktop** installed ([download](https://www.docker.com/products/docker-desktop))
- **kubectl** installed (comes with Docker Desktop, or [download](https://kubernetes.io/docs/tasks/tools/))
- **4GB+ RAM** available for Docker
- **4+ CPU cores** available
- **20GB+ free disk space**

---

## Step 1: Enable Kubernetes in Docker Desktop

1. Open **Docker Desktop**
2. Click the **gear icon** → **Settings**
3. Go to **Kubernetes** tab (left sidebar)
4. Check ✓ **"Enable Kubernetes"**
5. Click **"Apply & Restart"**
6. Wait for initialization (~2-5 minutes)

Verify Kubernetes is running:
```powershell
kubectl cluster-info
```

Expected output:
```
Kubernetes control plane is running at https://kubernetes.docker.internal:6443
CoreDNS is running at https://kubernetes.docker.internal:6443/api/v1/namespaces/kube-system/services/kube-dns
...
```

---

## Step 2: Navigate to Project Root

```powershell
cd D:\Travnet.io
```

All commands must be run from this directory.

---

## Step 3: Create Namespaces & Resource Quotas

```powershell
kubectl apply -f infra/k8s/namespaces.yaml
kubectl apply -f infra/k8s/resource-quotas.yaml
```

Verify:
```powershell
kubectl get namespaces
```

Expected output:
```
NAME                   STATUS   AGE
travnet-system         Active   2s
travnet-app            Active   2s
travnet-blockchain     Active   2s
kube-system            Active   1m
```

---

## Step 4: Deploy Infrastructure Services

Deploy Vault, Postgres, and Redis:

```powershell
kubectl apply -f infra/k8s/vault/
kubectl apply -f infra/k8s/postgres/
kubectl apply -f infra/k8s/redis/
```

Monitor startup:
```powershell
kubectl get pods -n travnet-system --watch
```

Wait until all pods show `Running`:
```
NAME                 READY   STATUS    RESTARTS   AGE
vault-0              1/1     Running   0          30s
postgres-0           1/1     Running   0          30s
redis-deployment...  1/1     Running   0          30s
```

Press `Ctrl+C` to exit watch mode.

---

## Step 5: Create Application Secrets

```powershell
kubectl apply -f infra/k8s/api-service/secret.yaml
```

⚠️ **WARNING:** Update the placeholder secrets before production!

Edit secrets:
```powershell
kubectl edit secret app-secrets -n travnet-app
```

Change these values from `CHANGE_ME_IN_PRODUCTION`:
- `database-url`
- `redis-url`
- `jwt-secret`
- `jwt-refresh-secret`

---

## Step 6: Deploy Application Services

Deploy API Service, Web App, and Fabric Adapter:

```powershell
# API Service
kubectl apply -f infra/k8s/api-service/

# Web App
kubectl apply -f infra/k8s/web-app/

# Fabric Adapter
kubectl apply -f infra/k8s/fabric-adapter/
```

Monitor startup:
```powershell
kubectl get pods -n travnet-app --watch
```

Wait for all pods to be `Running` and `Ready` (2/2 or similar).

---

## Step 7: Deploy Kong API Gateway

```powershell
kubectl apply -f infra/k8s/kong/
```

Verify all services:
```powershell
kubectl get pods -n travnet-system
kubectl get pods -n travnet-app
kubectl get pods -n travnet-blockchain
```

---

## Step 8: Access Your Services

### **Using Port Forwarding** (Easiest for local development)

**Access Kong Gateway:**
```powershell
kubectl port-forward -n travnet-system svc/kong-proxy 8080:80
```

In another terminal:
```powershell
# Test API
curl http://localhost:8080/api/health

# Test Web App
curl http://localhost:8080/
```

**Access Services Directly:**

Terminal 1: API Service
```powershell
kubectl port-forward -n travnet-app svc/api-service 4000:80
curl http://localhost:4000/health
```

Terminal 2: Web App
```powershell
kubectl port-forward -n travnet-app svc/web-app 3000:80
curl http://localhost:3000/
```

Terminal 3: Kong Admin API
```powershell
kubectl port-forward -n travnet-system svc/kong-admin 8001:8001
curl http://localhost:8001/status
```

---

## Step 9: Verify Deployment

Check all resources:
```powershell
# Show all pods
kubectl get pods -A

# Show all services
kubectl get svc -A

# Show HPA status
kubectl get hpa -n travnet-app

# Show resource usage
kubectl top pods -n travnet-app
kubectl top nodes
```

Check logs for any errors:
```powershell
# API Service logs
kubectl logs -n travnet-app -l app=api-service -f

# Web App logs
kubectl logs -n travnet-app -l app=web-app -f

# Kong logs
kubectl logs -n travnet-system -l app=kong -f
```

---

## Step 10: Test Full Stack

With port-forward running (`kubectl port-forward -n travnet-system svc/kong-proxy 8080:80`):

```powershell
# Test API endpoint (strips /api prefix)
curl http://localhost:8080/api/health
# Expected: {"status":"ok"} or similar

# Test Web App (root path)
curl http://localhost:8080/
# Expected: HTML response with admin panel

# Test Blockchain (strips /blockchain prefix)
curl http://localhost:8080/blockchain/health
# Expected: Blockchain adapter response
```

---

## Common Tasks

### View HPA Auto-Scaling in Action

```powershell
# Watch HPA scale pods as load changes
kubectl get hpa -n travnet-app --watch

# View detailed metrics
kubectl describe hpa api-service-hpa -n travnet-app

# See current resource usage
kubectl top pods -n travnet-app
```

### Check Database Migrations

```powershell
# View Prisma migration logs
kubectl logs -n travnet-app -l app=api-service -c prisma-migrate
```

### Execute Command in Pod

```powershell
# Get shell access to API service
kubectl exec -it -n travnet-app deployment/api-service -- /bin/sh

# Run commands in container
kubectl exec -n travnet-app deployment/api-service -- npx prisma db push
```

### View Service Endpoints

```powershell
# See which pods are behind each service
kubectl get endpoints -n travnet-app
kubectl get endpoints -n travnet-system
```

---

## Cleanup

### Stop Services (Keep Data)
```powershell
# Delete all pods (will restart if deployments exist)
kubectl delete all --all -n travnet-app
kubectl delete all --all -n travnet-system
kubectl delete all --all -n travnet-blockchain
```

### Full Cleanup (Delete Everything)
```powershell
# Delete all namespaces and resources
kubectl delete namespace travnet-app travnet-system travnet-blockchain
```

### Restart Everything
```powershell
# Delete namespaces
kubectl delete namespace travnet-app travnet-system travnet-blockchain

# Wait a few seconds
Start-Sleep -Seconds 5

# Redeploy from Step 3
kubectl apply -f infra/k8s/namespaces.yaml
kubectl apply -f infra/k8s/resource-quotas.yaml
# ... continue with steps 4-7
```

---

## Troubleshooting

### "kubectl: command not found"
Docker Desktop includes kubectl. Restart Docker Desktop or restart your terminal.

### Pods stuck in "Pending"
```powershell
# Check events for why pod can't start
kubectl describe pod <pod-name> -n travnet-app

# Common reasons:
# - Insufficient resources (reduce Docker memory allocation)
# - ImagePullBackOff (Docker images not built)
# - ResourceQuota exceeded (check quotas)
```

### "ImagePullBackOff"
Docker images haven't been built. Need to build them first:
```powershell
# Build all images (requires Docker running)
cd infra/scripts
./build-images.sh
```

### LoadBalancer Service shows `<pending>` EXTERNAL-IP
This is normal for Docker Desktop. Use `kubectl port-forward` instead to access Kong.

### Pod keeps restarting (CrashLoopBackOff)
Check pod logs:
```powershell
kubectl logs -n travnet-app deployment/api-service
kubectl logs -n travnet-app deployment/web-app
```

### Database connection errors
Ensure:
1. Postgres pod is running: `kubectl get pod -n travnet-system -l app=postgres`
2. Secret has correct DATABASE_URL: `kubectl get secret app-secrets -n travnet-app -o yaml | grep database-url`
3. Init container completed: `kubectl logs <api-service-pod> -c prisma-migrate -n travnet-app`

### Port already in use
If `kubectl port-forward` says port is in use:
```powershell
# Find process using the port
Get-Process -Id (Get-NetTCPConnection -LocalPort 8080).OwningProcess

# Kill it or use different port
kubectl port-forward -n travnet-system svc/kong-proxy 9090:80
```

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────┐
│                    Kong API Gateway                          │
│              (port-forward: localhost:8080)                  │
└──────────────┬───────────────────────────────────────────────┘
               │
        ┌──────┴──────┬──────────────┬──────────────┐
        │             │              │              │
   ┌────▼────┐   ┌────▼────┐   ┌────▼────┐   ┌────▼────┐
   │ Web App │   │   API   │   │ Fabric  │   │  Health │
   │ :3000   │   │ :4000   │   │ :7000   │   │ Checks  │
   │ 2-10 🔄 │   │ 2-15 🔄 │   │ 1       │   │         │
   └────┬────┘   └────┬────┘   └────┬────┘   └─────────┘
        │             │              │
        └─────────────┼──────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
   ┌────▼───┐   ┌────▼───┐   ┌────▼───┐
   │Postgres│   │ Redis  │   │ Vault  │
   │:5432   │   │:6379   │   │:8200   │
   │(stateful)  │        │   │        │
   └────────┘   └────────┘   └────────┘

🔄 = Auto-scales with HPA
```

---

## Next Steps

1. **Local Development**: Use port-forward for access
2. **CI/CD Pipeline**: Setup GitHub Actions in `.github/workflows/`
3. **Cloud Deployment**: Migrate to AWS EKS, Azure AKS, or GCP GKE
4. **Monitoring**: Add Prometheus & Grafana
5. **Logging**: Setup centralized logging (ELK stack)
6. **Security**: Configure Vault integration and TLS certificates

---

## Useful Resources

- [Kubernetes Docs](https://kubernetes.io/docs/)
- [kubectl Cheat Sheet](https://kubernetes.io/docs/reference/kubectl/cheatsheet/)
- [Kong Documentation](https://docs.konghq.com/)
- [Prisma Migration Docs](https://www.prisma.io/docs/orm/prisma-migrate/understanding-prisma-migrate)

---

## Getting Help

Check pod logs first:
```powershell
# Last 50 lines of logs
kubectl logs -n travnet-app deployment/api-service --tail=50

# Follow logs in real-time
kubectl logs -n travnet-app deployment/api-service -f

# Previous logs (if pod crashed)
kubectl logs -n travnet-app deployment/api-service --previous
```

Describe pod for events:
```powershell
kubectl describe pod <pod-name> -n travnet-app
```

---

**Happy deploying! 🚀**
