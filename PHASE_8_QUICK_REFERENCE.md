# Phase 8: Deployment Strategy - Quick Reference

## Zero-Downtime Deployment with Rolling Updates

---

## 🎯 Quick Start

### Option A: Kubernetes (EKS)

```bash
# 1. Create cluster
eksctl create cluster --name hotel-booking --region ap-southeast-1

# 2. Apply manifests
kubectl apply -f k8s/namespace.yml
kubectl apply -f k8s/configmap.yml
kubectl apply -f k8s/secret.yml
kubectl apply -f k8s/deployment.yml
kubectl apply -f k8s/service.yml

# 3. Monitor deployment
kubectl rollout status deployment/hotel-booking-backend -n hotel-booking -w

# 4. Update image (triggers rolling update)
kubectl set image deployment/hotel-booking-backend \
  backend=ghcr.io/your-org/hotel-booking-backend:v1.1.0 \
  -n hotel-booking

# 5. Rollback (if needed)
kubectl rollout undo deployment/hotel-booking-backend -n hotel-booking
```

### Option B: Docker Compose (Single Server)

```bash
# 1. Make scripts executable
chmod +x scripts/deploy.sh scripts/rollback.sh

# 2. Deploy with notifications
NOTIFICATION_WEBHOOK="https://hooks.slack.com/..." \
./scripts/deploy.sh

# 3. Monitor deployment
# Script shows color-coded status updates
# Auto-rollback on failure

# 4. Rollback (if needed)
./scripts/rollback.sh
```

---

## 📋 File Manifest

### Kubernetes Files (6)
```
k8s/namespace.yml          - Namespace isolation
k8s/configmap.yml          - 60+ configuration keys
k8s/secret.yml             - 12+ secrets (base64)
k8s/deployment.yml         - Rolling update strategy
k8s/service.yml            - Load balancer services
k8s/rbac.yml               - RBAC + auto-scaling
```

### Docker Compose Files (2)
```
scripts/deploy.sh          - Zero-downtime deployment (300+ lines)
scripts/rollback.sh        - Automatic rollback (250+ lines)
```

### Documentation (1)
```
PHASE_8_DEPLOYMENT_GUIDE.md - Complete deployment guide (400+ lines)
```

---

## 🚀 Deployment Strategies

### Kubernetes Rolling Update
```
Strategy: RollingUpdate
├── maxSurge: 1              (allow 1 extra pod)
├── maxUnavailable: 0        (zero downtime)
├── Replicas: 3 (backend) / 2 (frontend)
├── Auto-scaling: 3-10 pods (based on CPU/memory)
└── Health Checks:
    ├── Liveness: restart if dead
    ├── Readiness: route traffic only if ready
    └── Startup: allow 300s for slow starts
```

### Docker Compose Rolling Update
```
Process:
1. Create timestamped backup
2. Pull latest images
3. Stop service
4. Start updated service
5. Wait 5 seconds
6. Health check (60 retries × 5s = 300s timeout)
7. Repeat for each service
8. Final verification
9. Auto-rollback on failure
```

---

## ⚙️ Configuration

### ConfigMap Keys (60+)
```
Environment Settings:
- NODE_ENV: production
- PORT: 5000
- LOG_LEVEL: info
- CORS_ORIGIN: https://hotel-booking.example.com

Database:
- DB_HOST: postgres.hotel-booking.svc.cluster.local
- DB_PORT: 5432
- DB_POOL_MIN: 5
- DB_POOL_MAX: 20

Feature Flags:
- ENABLE_ADMIN_DASHBOARD: true
- ENABLE_BOOKING_NOTIFICATIONS: true
- ENABLE_EMAIL_VERIFICATION: true

Rate Limiting:
- RATE_LIMIT_WINDOW: 900000
- RATE_LIMIT_MAX_REQUESTS: 100
```

### Secrets (12+)
```
Database Credentials (base64):
- DB_USER
- DB_PASSWORD
- DATABASE_URL

Authentication:
- JWT_SECRET (256-bit)

Email (SMTP):
- SMTP_HOST
- SMTP_USER
- SMTP_PASSWORD

Cloud Services:
- AWS_ACCESS_KEY_ID
- AWS_SECRET_ACCESS_KEY
- AWS_S3_BUCKET
```

---

## 🔍 Health Checks

### Kubernetes Probes

**Liveness Probe** (Restart if dead)
```yaml
initialDelaySeconds: 30  # Wait 30s before first check
periodSeconds: 10        # Check every 10 seconds
failureThreshold: 3      # Restart after 3 failures
timeout: 5s
```

**Readiness Probe** (Remove from LB if not ready)
```yaml
initialDelaySeconds: 10  # Wait 10s
periodSeconds: 5         # Check every 5 seconds
failureThreshold: 2      # Remove after 2 failures
timeout: 3s
```

**Startup Probe** (Allow time for slow starts)
```yaml
failureThreshold: 30     # Allow 30 × 10s = 300s total
periodSeconds: 10
```

### Docker Compose Health Check
```bash
URL: http://localhost:5000/api/health
Retries: 60 (5s each = 300s total)
Expected: HTTP 200 + {"status":"ok"}
```

---

## 📊 Scaling Configuration

### Horizontal Pod Autoscaler (HPA)

```yaml
Min Replicas: 3
Max Replicas: 10

CPU Scaling:
- Target: 70% utilization
- Scale up: 100%, period 30s
- Scale down: 50%, period 60s

Memory Scaling:
- Target: 80% utilization
- Same scaling policies
```

### Pod Disruption Budget (PDB)

```yaml
Min Available: 2  # Always keep 2+ replicas available
```

---

## 🔄 Monitoring Updates

### Kubernetes

```bash
# Watch real-time rollout
kubectl rollout status deployment/hotel-booking-backend -n hotel-booking -w

# View pod events
kubectl get events -n hotel-booking

# Check pod logs
kubectl logs -f deployment/hotel-booking-backend -n hotel-booking

# View all resources
kubectl get all -n hotel-booking
```

### Docker Compose

```bash
# Watch deployment progress
# Script shows real-time colored output:
# [INFO]    - Information messages
# [SUCCESS] - Completed steps
# [WARN]    - Warnings
# [ERROR]   - Failed steps

# Check logs after deployment
docker-compose logs backend

# View service status
docker-compose ps
```

---

## 🔙 Rollback Procedures

### Kubernetes Rollback

```bash
# Quick rollback (undo last deployment)
kubectl rollout undo deployment/hotel-booking-backend -n hotel-booking

# View revision history
kubectl rollout history deployment/hotel-booking-backend -n hotel-booking

# Rollback to specific revision
kubectl rollout undo deployment/hotel-booking-backend \
  --to-revision=2 -n hotel-booking

# Monitor rollback
kubectl rollout status deployment/hotel-booking-backend -n hotel-booking -w
```

### Docker Compose Rollback

```bash
# List available backups
./scripts/rollback.sh --list

# Rollback to latest backup
./scripts/rollback.sh

# Rollback to specific backup
./scripts/rollback.sh ./backups/deployment-20240601-120000

# Show help
./scripts/rollback.sh -h
```

### Backup Structure

```
backups/
├── deployment-20240601-120000/
│   ├── docker-compose.prod.yml
│   ├── .env.backup
│   └── database-20240601-120000.sql.gz
├── deployment-20240601-110000/
│   └── ...
└── deployment-20240601-100000/
    └── ...
```

---

## 🔐 Security Considerations

### Kubernetes Security
- ✅ Non-root user execution (UID: 1000)
- ✅ Read-only root filesystem
- ✅ Dropped capabilities
- ✅ Service account isolation
- ✅ RBAC enforcement

### Docker Compose Security
- ✅ Database backup before deployment
- ✅ Configuration backup preservation
- ✅ Automatic rollback on failure
- ✅ Health verification
- ✅ Timestamped snapshots

### Deployment Security
- ✅ No passwords in logs
- ✅ Secrets base64 encoded
- ✅ TLS certificates stored securely
- ✅ Database credentials isolated
- ✅ API keys in secrets only

---

## 📈 Performance Metrics

### Resource Allocation

**Backend Pod:**
- CPU Request: 100m (0.1 CPU)
- CPU Limit: 500m (0.5 CPU)
- Memory Request: 256Mi
- Memory Limit: 512Mi

**Frontend Pod:**
- CPU Request: 50m (0.05 CPU)
- CPU Limit: 200m (0.2 CPU)
- Memory Request: 128Mi
- Memory Limit: 256Mi

### Scaling Triggers
- CPU > 70% → Scale up
- Memory > 80% → Scale up
- CPU < 40% → Scale down
- Memory < 50% → Scale down

---

## ✅ Deployment Checklist

### Pre-Deployment
- [ ] All tests passing (50+)
- [ ] Code reviewed
- [ ] Security scan complete
- [ ] Database migrations ready
- [ ] Backup created
- [ ] Health check verified
- [ ] Load balanced configured
- [ ] SSL certificate valid

### During Deployment
- [ ] Monitoring dashboards open
- [ ] Alerts configured
- [ ] Logs being collected
- [ ] Script running successfully
- [ ] No manual intervention needed

### Post-Deployment
- [ ] All services healthy
- [ ] Endpoints responding (HTTP 200)
- [ ] Metrics being collected
- [ ] No error rate spike
- [ ] Performance acceptable
- [ ] Database migrated
- [ ] Backup preserved

---

## 🆘 Troubleshooting

### Kubernetes Issues

**Pod not starting:**
```bash
kubectl describe pod PODNAME -n hotel-booking
kubectl logs PODNAME -n hotel-booking
kubectl get events -n hotel-booking
```

**Liveness probe failing:**
```bash
# Check service health manually
kubectl exec -it PODNAME -n hotel-booking -- curl localhost:5000/api/health

# Increase initialDelaySeconds if slow startup
kubectl edit deployment hotel-booking-backend -n hotel-booking
```

### Docker Compose Issues

**Deployment failing:**
```bash
# Check docker-compose syntax
docker-compose -f docker-compose.prod.yml config

# Check service logs
docker-compose logs backend

# Verify services
docker-compose ps
```

**Rollback needed:**
```bash
# List backups
./scripts/rollback.sh --list

# Restore
./scripts/rollback.sh ./backups/deployment-XXX
```

---

## 📚 Additional Resources

- **Kubernetes Deployment:** k8s/deployment.yml
- **Docker Deploy Script:** scripts/deploy.sh
- **Rollback Script:** scripts/rollback.sh
- **Full Guide:** PHASE_8_DEPLOYMENT_GUIDE.md
- **Infrastructure:** infrastructure/README.md

---

## 🎯 Comparison: When to Use What

| Scenario | Kubernetes | Docker Compose |
|----------|-----------|-----------------|
| Enterprise prod | ✅ | ❌ |
| Single server | ❌ | ✅ |
| Auto-scaling | ✅ | ❌ |
| Simple setup | ❌ | ✅ |
| Multi-region | ✅ | ❌ |
| Dev environment | ✅ | ✅ |
| Budget constraint | ❌ | ✅ |
| Team expertise | Complex | Simple |

---

**Phase 8: Deployment Strategy - Ready for Production! 🚀**

Choose your deployment strategy and deploy with zero downtime guaranteed!
