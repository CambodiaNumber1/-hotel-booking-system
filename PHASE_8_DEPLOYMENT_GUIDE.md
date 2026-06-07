# Hotel Booking System - Phase 8: Deployment Strategy Guide

## Complete Zero-Downtime Deployment with Rolling Updates

This guide covers two deployment strategies for the Hotel Booking System: Kubernetes rolling updates and Docker Compose rolling deployment scripts.

---

## 📋 Table of Contents

1. [Kubernetes Deployment](#kubernetes-deployment)
2. [Docker Compose Rolling Update](#docker-compose-rolling-update)
3. [Comparison & Selection](#comparison--selection)
4. [Implementation Guide](#implementation-guide)
5. [Troubleshooting](#troubleshooting)

---

## 🎯 Kubernetes Deployment

### Option A: Kubernetes Rolling Updates (Recommended for Scale)

Kubernetes provides built-in rolling update capabilities for zero-downtime deployments.

#### Key Components

**1. Namespace (k8s/namespace.yml)**
- Isolates Hotel Booking System resources
- Prevents resource conflicts with other applications
- Enables RBAC and network policies

**2. ConfigMap (k8s/configmap.yml)**
- Stores non-sensitive configuration
- 50+ environment variables
- Database connection settings
- Feature flags and rate limiting

**3. Secrets (k8s/secret.yml)**
- Stores sensitive data (base64 encoded)
- Database credentials
- JWT secrets
- API keys
- TLS certificates

**4. Deployment (k8s/deployment.yml)**
- **Strategy**: RollingUpdate (maxSurge: 1, maxUnavailable: 0)
- **Replicas**: 3 for backend, 2 for frontend
- **Health Checks**: Liveness, readiness, startup probes
- **Resources**: CPU/Memory requests and limits
- **Pod Anti-Affinity**: Spreads pods across nodes
- **Graceful Shutdown**: 30-second termination grace period

**5. Services (k8s/service.yml)**
- **Internal Services**: ClusterIP for backend and frontend
- **Load Balancers**: External access for API and web
- **Session Affinity**: ClientIP for stateful connections

**6. RBAC (k8s/rbac.yml)**
- **ServiceAccount**: Identity for pods
- **Role**: Permissions for accessing resources
- **RoleBinding**: Links role to service account
- **PodDisruptionBudget**: Ensures availability during disruptions
- **HorizontalPodAutoscaler**: Auto-scales based on CPU/memory

### Rolling Update Strategy

```
Current State (3 replicas):
Pod-1 (v1.0) → Pod-2 (v1.0) → Pod-3 (v1.0)

Step 1: Scale up (maxSurge: 1)
Pod-1 (v1.0) → Pod-2 (v1.0) → Pod-3 (v1.0) → Pod-4 (v1.1)

Step 2: Remove old pod
Pod-2 (v1.0) → Pod-3 (v1.0) → Pod-4 (v1.1)

Step 3: Add new pod
Pod-2 (v1.0) → Pod-3 (v1.0) → Pod-4 (v1.1) → Pod-5 (v1.1)

Step 4: Remove old pod
Pod-3 (v1.0) → Pod-4 (v1.1) → Pod-5 (v1.1)

Step 5: Add new pod
Pod-3 (v1.0) → Pod-4 (v1.1) → Pod-5 (v1.1) → Pod-6 (v1.1)

Final State (3 replicas):
Pod-4 (v1.1) → Pod-5 (v1.1) → Pod-6 (v1.1) ✅ All updated, zero downtime
```

### Deployment Files Overview

#### k8s/deployment.yml (500+ lines)

**Backend Deployment Configuration**
```yaml
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1              # Allow 1 extra pod
      maxUnavailable: 0        # Keep all pods available
  replicas: 3
  
  # Probes for health management
  livenessProbe:               # Restart if dead
    initialDelaySeconds: 30
    periodSeconds: 10
    failureThreshold: 3
  
  readinessProbe:              # Route traffic only if ready
    initialDelaySeconds: 10
    periodSeconds: 5
    failureThreshold: 2
  
  startupProbe:                # Allow 5 minutes for startup
    failureThreshold: 30
```

**Frontend Deployment Configuration**
- 2 replicas for load distribution
- Lower resource requirements (50-200m CPU)
- HTML caching optimization
- Session affinity for sticky sessions

#### k8s/service.yml (80+ lines)

**Three Service Types**:
1. **hotel-booking-backend** (ClusterIP)
   - Internal service for API
   - Ports: 5000 (HTTP), 9090 (Metrics)

2. **hotel-booking-api** (LoadBalancer)
   - External access to API
   - NLB for high performance
   - Session affinity enabled

3. **hotel-booking-web** (LoadBalancer)
   - External access to frontend
   - NLB for web traffic
   - Sticky sessions (ClientIP)

#### k8s/configmap.yml (60+ configuration keys)

**Environment Variables**:
- Node.js settings
- Database config
- Feature flags
- Rate limiting
- Cache TTL
- Logging configuration

#### k8s/secret.yml (12+ secret fields)

**Sensitive Data** (base64 encoded):
- Database credentials
- JWT secret
- SMTP configuration
- AWS credentials
- API keys

#### k8s/rbac.yml (Service account & policies)

**Security Configuration**:
- ServiceAccount for pod identity
- Role with least-privilege permissions
- PodDisruptionBudget (min 2 replicas available)
- HorizontalPodAutoscaler (3-10 replicas, CPU/memory-based)

### Kubernetes Deployment Steps

#### 1. Create Cluster

```bash
# Using EKS (AWS)
eksctl create cluster --name hotel-booking \
  --region ap-southeast-1 \
  --nodegroup-name standard \
  --node-type t3.medium \
  --nodes 3
```

#### 2. Apply Kubernetes Manifests

```bash
# Create namespace
kubectl apply -f k8s/namespace.yml

# Create secrets (update with real values first)
kubectl apply -f k8s/secret.yml

# Create config
kubectl apply -f k8s/configmap.yml

# Create RBAC
kubectl apply -f k8s/rbac.yml

# Create deployments and services
kubectl apply -f k8s/deployment.yml
kubectl apply -f k8s/service.yml
```

#### 3. Monitor Deployment

```bash
# Watch rollout status
kubectl rollout status deployment/hotel-booking-backend -n hotel-booking

# View pods
kubectl get pods -n hotel-booking -w

# Check service endpoints
kubectl get endpoints -n hotel-booking
```

#### 4. Trigger Rolling Update

```bash
# Update image
kubectl set image deployment/hotel-booking-backend \
  backend=ghcr.io/your-org/hotel-booking-backend:v1.1.0 \
  -n hotel-booking

# Or edit deployment
kubectl edit deployment hotel-booking-backend -n hotel-booking
```

#### 5. Rollback if Needed

```bash
# Automatic rollback
kubectl rollout undo deployment/hotel-booking-backend -n hotel-booking

# Rollback to specific revision
kubectl rollout history deployment/hotel-booking-backend -n hotel-booking
kubectl rollout undo deployment/hotel-booking-backend --to-revision=2 -n hotel-booking
```

---

## 🐳 Docker Compose Rolling Update

### Option B: Docker Compose Rolling Update Scripts

For simpler deployments or development environments without Kubernetes.

#### Scripts Overview

**1. scripts/deploy.sh (300+ lines)**
- Pre-deployment backup
- Image pull with verification
- Health check validation
- Automatic rollback on failure
- Webhook notifications
- Detailed logging

**2. scripts/rollback.sh (250+ lines)**
- List available backups
- Select backup to restore
- Confirmation prompt
- Service verification
- Rollback validation

#### Deployment Workflow

```
┌─────────────────┐
│  Start Deploy   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Pre-flight Checks
│ - docker-compose
│ - curl, jq
│ - config file
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Display Status │
│  docker-compose │
│  ps            │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Create Backup  │
│  - DB dump      │
│  - Config copy  │
│  - Timestamp    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Pull Images     │
│ - Check updates │
│ - Verify SHA256 │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Rolling Update  │
│ - Stop backend  │
│ - Start backend │
│ - Health check  │
│ - Stop frontend │
│ - Start frontend
│ - Health check  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Post-deployment │
│ - Final checks  │
│ - Log results   │
│ - Send webhook  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Success/Failure
└─────────────────┘
```

### Deploy Script Features

#### Pre-deployment
```bash
# Check requirements
- Docker Compose available
- curl for health checks
- Configuration files present

# Display current status
docker-compose ps

# Create timestamped backup
./backups/deployment-20240601-120000/
  ├── docker-compose.prod.yml
  ├── .env.backup
  └── database-20240601-120000.sql.gz
```

#### Rolling Update
```bash
# For each service (backend, frontend):
1. Stop service
   docker-compose stop SERVICE

2. Start updated service
   docker-compose up -d SERVICE

3. Wait 5 seconds for initialization

4. Check health
   curl http://localhost:5000/api/health
```

#### Health Check
```bash
# Retry logic
- 60 attempts (60 * 5 seconds = 300 seconds timeout)
- 5-second interval between attempts
- HTTP 200 = success
- Anything else = retry or failure
```

#### Automatic Rollback
```bash
# If deployment fails:
1. Restore docker-compose from backup
2. Restore environment file
3. Stop current services
4. Start previous version
5. Verify health
6. Send notification
```

### Deploy Script Usage

```bash
# Make scripts executable
chmod +x scripts/deploy.sh
chmod +x scripts/rollback.sh

# Standard deployment
./scripts/deploy.sh

# With webhook notifications
NOTIFICATION_WEBHOOK="https://hooks.slack.com/..." ./scripts/deploy.sh

# With custom health check URL
HEALTH_CHECK_URL="http://api.example.com/health" ./scripts/deploy.sh

# With custom compose file
COMPOSE_FILE="docker-compose.prod.yml" ./scripts/deploy.sh
```

### Rollback Script Usage

```bash
# Rollback to latest backup
./scripts/rollback.sh

# List available backups
./scripts/rollback.sh --list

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

## 📊 Comparison & Selection

### Kubernetes vs Docker Compose

| Feature | Kubernetes | Docker Compose |
|---------|-----------|-----------------|
| **Scale** | Large (100+ nodes) | Small-Medium (1-5 servers) |
| **Complexity** | High | Low |
| **High Availability** | Native (multi-zone) | Manual configuration |
| **Rolling Updates** | Built-in | Script-based |
| **Auto-scaling** | HPA (CPU/Memory) | Manual or external |
| **Cost** | Medium ($100-500/month) | Low ($10-50/month) |
| **Learning Curve** | Steep | Gentle |
| **Monitoring** | Prometheus/Grafana native | Manual setup |
| **Secrets Management** | Built-in | Environment files |
| **Multi-region** | Supported | Not native |
| **Production Ready** | Yes | Yes |
| **Development** | Yes | Ideal |

### Selection Criteria

**Choose Kubernetes if:**
- ✅ Running on AWS EKS, GKE, or AKS
- ✅ Need auto-scaling
- ✅ Multi-region deployment required
- ✅ Large team managing infrastructure
- ✅ 100+ replicas needed
- ✅ Complex traffic routing required

**Choose Docker Compose if:**
- ✅ Single-server or small cluster (<5 servers)
- ✅ Development environment
- ✅ Budget constraints
- ✅ Simple application stack
- ✅ Minimal ops overhead
- ✅ Quick deployment needed

---

## 🚀 Implementation Guide

### Option A: Kubernetes Implementation

#### Step 1: Prepare Cluster

```bash
# Create EKS cluster
eksctl create cluster --name hotel-booking \
  --region ap-southeast-1 \
  --nodegroup-name workers \
  --node-type t3.medium \
  --nodes 3

# Get cluster credentials
aws eks update-kubeconfig --name hotel-booking --region ap-southeast-1

# Verify connection
kubectl get nodes
```

#### Step 2: Update Secret Values

```bash
# Edit secret.yml with real values
vi k8s/secret.yml

# Encode secrets (macOS/Linux)
echo -n 'your-db-password' | base64

# Apply secrets
kubectl apply -f k8s/secret.yml
```

#### Step 3: Update ConfigMap

```bash
# Edit configmap.yml with your URLs/settings
vi k8s/configmap.yml

# Apply config
kubectl apply -f k8s/configmap.yml
```

#### Step 4: Update Image Registries

```bash
# In k8s/deployment.yml, update image URLs:
# FROM:
image: ghcr.io/your-org/hotel-booking-backend:latest

# TO:
image: YOUR_REGISTRY/hotel-booking-backend:v1.0.0
```

#### Step 5: Deploy

```bash
# Apply manifests in order
kubectl apply -f k8s/namespace.yml
kubectl apply -f k8s/rbac.yml
kubectl apply -f k8s/secret.yml
kubectl apply -f k8s/configmap.yml
kubectl apply -f k8s/deployment.yml
kubectl apply -f k8s/service.yml

# Verify deployment
kubectl get all -n hotel-booking
kubectl logs -f deployment/hotel-booking-backend -n hotel-booking
```

#### Step 6: Monitor Update

```bash
# Create new image tag
docker tag hotel-booking-backend:1.0.0 hotel-booking-backend:1.0.1

# Trigger rolling update
kubectl set image deployment/hotel-booking-backend \
  backend=YOUR_REGISTRY/hotel-booking-backend:1.0.1 \
  -n hotel-booking

# Watch progress
kubectl rollout status deployment/hotel-booking-backend -n hotel-booking -w
```

### Option B: Docker Compose Implementation

#### Step 1: Prepare Scripts

```bash
# Make scripts executable
chmod +x scripts/deploy.sh scripts/rollback.sh

# Verify they work
./scripts/deploy.sh --help  # Should show usage
./scripts/rollback.sh --help
```

#### Step 2: Configure Environment

```bash
# Create deployment configuration
export COMPOSE_FILE="docker-compose.prod.yml"
export HEALTH_CHECK_URL="http://localhost:5000/api/health"
export NOTIFICATION_WEBHOOK="https://your-webhook.com"
```

#### Step 3: Test Health Check

```bash
# Verify service is healthy
curl http://localhost:5000/api/health

# Expected response: {"status":"ok","timestamp":"..."}
```

#### Step 4: Create Initial Backup

```bash
# Manual backup before first deploy
mkdir -p backups/deployment-$(date +%Y%m%d-%H%M%S)
cp docker-compose.prod.yml backups/deployment-*/
cp .env backups/deployment-*/
```

#### Step 5: Deploy Updates

```bash
# Deploy with notifications
NOTIFICATION_WEBHOOK="https://hooks.slack.com/..." \
./scripts/deploy.sh

# Output:
# [INFO] Starting Hotel Booking System Deployment
# [INFO] Pulling latest container images...
# [SUCCESS] Container images pulled successfully
# [INFO] Starting rolling update for service: backend
# [SUCCESS] Service backend updated and healthy
# ...
# [SUCCESS] Deployment completed successfully!
```

#### Step 6: Rollback if Needed

```bash
# View available backups
./scripts/rollback.sh --list

# Rollback to specific version
./scripts/rollback.sh ./backups/deployment-20240601-120000

# Confirms with user:
# This will restore the system from backup: ...
# Are you sure? (yes/no):
```

---

## 🔧 Troubleshooting

### Kubernetes Issues

**Pods not starting:**
```bash
# Check pod status
kubectl describe pod PODNAME -n hotel-booking

# Check logs
kubectl logs PODNAME -n hotel-booking

# Check events
kubectl get events -n hotel-booking
```

**Liveness probe failures:**
```bash
# Verify health endpoint works
kubectl exec -it PODNAME -n hotel-booking -- curl localhost:5000/api/health

# Increase initialDelaySeconds if startup is slow
kubectl edit deployment hotel-booking-backend -n hotel-booking
```

**Readiness probe failures:**
```bash
# Check application logs
kubectl logs PODNAME -n hotel-booking

# Verify dependencies (DB, Redis)
kubectl get pods -n hotel-booking | grep -E "postgres|redis"
```

### Docker Compose Issues

**Deploy script fails:**
```bash
# Check docker-compose syntax
docker-compose -f docker-compose.prod.yml config

# Verify services exist
docker-compose -f docker-compose.prod.yml ps

# Check service logs
docker-compose -f docker-compose.prod.yml logs backend
```

**Health check timeouts:**
```bash
# Verify endpoint is accessible
curl http://localhost:5000/api/health

# Check service startup
docker-compose logs backend | tail -20

# Increase timeout in deploy.sh:
# HEALTH_CHECK_TIMEOUT=600  # 10 minutes
```

**Rollback script issues:**
```bash
# List backups
ls -la backups/

# Verify backup integrity
cat backups/deployment-*/docker-compose.prod.yml

# Manual rollback
docker-compose -f docker-compose.prod.yml down
cp backups/deployment-XXX/.env .
docker-compose -f docker-compose.prod.yml up -d
```

---

## ✅ Validation Checklist

### Pre-Deployment

- [ ] All tests passing (50+ unit tests)
- [ ] Code reviewed and approved
- [ ] Security scanning complete
- [ ] Database migrations prepared
- [ ] Backup created
- [ ] Health checks verified
- [ ] Load balanced correctly
- [ ] SSL certificate valid

### During Deployment

- [ ] Monitoring dashboards open
- [ ] Alerts configured
- [ ] Logs being collected
- [ ] No manual interventions needed
- [ ] Graceful shutdown working

### Post-Deployment

- [ ] All pods/services healthy
- [ ] Endpoints responding correctly
- [ ] Database migrations successful
- [ ] Metrics being collected
- [ ] No error rate spike
- [ ] Performance acceptable
- [ ] User traffic routing correctly

---

## 📊 Phase 8 Summary

✅ **Kubernetes Deployment (Option A)**
- Complete k8s manifests for production
- Rolling update strategy with zero downtime
- Auto-scaling with HPA
- Full RBAC and security policies
- Backup and recovery procedures

✅ **Docker Compose Rolling Update (Option B)**
- Production-ready deployment script
- Automatic health checking
- Backup and rollback capabilities
- Webhook notifications
- Detailed logging and status reporting

✅ **Both Options**
- Zero-downtime deployments
- Automatic rollback on failure
- Health verification
- Configurable and extensible
- Production-ready code

---

**Phase 8: Deployment Strategy - COMPLETE ✅**

Two fully implemented deployment strategies ready for production use!
