# GitHub Actions Deployment Guide

## 🚀 Complete Deployment Setup

This guide covers deploying the Hotel Booking System using GitHub Actions to various environments.

## 📋 Prerequisites

1. GitHub Repository created
2. GitHub Secrets configured (see CI_CD_GUIDE.md)
3. Deployment target configured (AWS EC2, VPS, or local)
4. SSH key for deployment server (if applicable)

## 🌍 Deployment Targets

### Option 1: AWS EC2

#### Prerequisites
- AWS account with EC2 access
- EC2 instance running Ubuntu/Debian
- AWS credentials configured

#### Setup Steps

**1. Create AWS IAM User**
```bash
# Go to AWS Console → IAM → Users
# Create user with EC2 and ECS permissions
```

**2. Get AWS Credentials**
```bash
# Create access keys for the user
# Copy Access Key ID and Secret Access Key
```

**3. Add to GitHub Secrets**
```bash
./setup-github-secrets.sh
# Set:
# - AWS_ACCESS_KEY_ID
# - AWS_SECRET_ACCESS_KEY
# - PROD_AWS_ACCESS_KEY_ID
# - PROD_AWS_SECRET_ACCESS_KEY
```

**4. Configure EC2 Instance**
```bash
# SSH into instance
ssh -i your-key.pem ubuntu@your-ec2-instance.com

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Create application directory
mkdir -p /opt/hotel-booking-system
cd /opt/hotel-booking-system

# Setup environment
curl -o .env https://raw.githubusercontent.com/YOUR_USERNAME/hotel-booking-system/main/.env.example
# Edit .env with production values
nano .env
```

**5. Setup Deployment Script**
```bash
# Create deployment script in your repository
# File: scripts/deploy-aws.sh

#!/bin/bash
set -e

echo "Starting AWS EC2 deployment..."

# SSH into EC2 instance
ssh -i $AWS_KEY_PATH ubuntu@$AWS_INSTANCE_HOST << 'EOF'
  cd /opt/hotel-booking-system
  
  # Pull latest code
  git pull origin main
  
  # Pull latest images
  docker pull $REGISTRY/$IMAGE_NAME/backend:main
  docker pull $REGISTRY/$IMAGE_NAME/frontend:main
  
  # Stop old containers
  docker-compose down
  
  # Start new containers
  docker-compose up -d
  
  # Initialize database (first time only)
  docker-compose exec -T backend npm run db:init || true
  
  echo "Deployment complete!"
EOF
```

### Option 2: Self-Hosted Server (VPS)

#### Prerequisites
- VPS/dedicated server with public IP
- SSH access
- Docker & Docker Compose installed

#### Setup Steps

**1. Generate SSH Key**
```bash
# Generate SSH key pair
ssh-keygen -t rsa -b 4096 -f deployment_key

# Copy public key to server
ssh-copy-id -i deployment_key.pub user@your-server.com
```

**2. Add SSH Key to GitHub**
```bash
# Go to: Settings → Secrets and variables → Actions
# Add secret: DEPLOYMENT_SSH_KEY
# Value: Content of deployment_key (private key)

# Add secret: DEPLOYMENT_HOST
# Value: your-server.com

# Add secret: DEPLOYMENT_USER
# Value: ubuntu or centos or your user
```

**3. Setup Deployment Script**
```bash
# Create: scripts/deploy-vps.sh

#!/bin/bash
set -e

echo "Deploying to VPS..."

# Connect to server
ssh -i /tmp/deploy_key \
    -o StrictHostKeyChecking=no \
    $DEPLOYMENT_USER@$DEPLOYMENT_HOST << 'EOF'
  
  cd /home/hotel-booking-system
  
  # Pull latest code
  git pull origin main
  
  # Pull latest images
  docker pull $REGISTRY/$IMAGE_NAME/backend:main
  docker pull $REGISTRY/$IMAGE_NAME/frontend:main
  
  # Restart services
  docker-compose down
  docker-compose up -d
  
  echo "Deployment complete!"
EOF
```

**4. Update GitHub Workflow**
Add to `.github/workflows/ci-cd.yml`:
```yaml
deploy-prod:
  # ... existing config ...
  steps:
    - name: Deploy to Production
      env:
        DEPLOYMENT_SSH_KEY: ${{ secrets.DEPLOYMENT_SSH_KEY }}
        DEPLOYMENT_HOST: ${{ secrets.DEPLOYMENT_HOST }}
        DEPLOYMENT_USER: ${{ secrets.DEPLOYMENT_USER }}
      run: |
        # Save SSH key
        mkdir -p ~/.ssh
        echo "$DEPLOYMENT_SSH_KEY" > /tmp/deploy_key
        chmod 600 /tmp/deploy_key
        
        # Run deployment script
        bash scripts/deploy-vps.sh
```

### Option 3: Docker Swarm

#### Prerequisites
- Docker Swarm cluster configured
- Manager node accessible
- Docker registry configured

#### Setup Steps

**1. Initialize Swarm**
```bash
# On manager node
docker swarm init

# Get join token
docker swarm join-token worker
```

**2. Create Stack File**
```yaml
# File: docker-compose.prod.yml
version: '3.9'

services:
  backend:
    image: ghcr.io/YOUR_USERNAME/hotel-booking-system/backend:main
    deploy:
      replicas: 3
      resources:
        limits:
          cpus: '1'
          memory: 512M
      restart_policy:
        condition: on-failure

  frontend:
    image: ghcr.io/YOUR_USERNAME/hotel-booking-system/frontend:main
    deploy:
      replicas: 2
      resources:
        limits:
          cpus: '0.5'
          memory: 256M

  # Add load balancer
  nginx-lb:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    deploy:
      replicas: 2
    volumes:
      - ./nginx-lb.conf:/etc/nginx/nginx.conf:ro
```

**3. Deploy Stack**
```bash
# Deploy to swarm
docker stack deploy -c docker-compose.prod.yml hotel-booking

# View status
docker stack services hotel-booking
```

### Option 4: Kubernetes

#### Prerequisites
- Kubernetes cluster (EKS, GKE, or local)
- kubectl configured
- Helm (optional)

#### Setup Steps

**1. Create Namespace**
```bash
kubectl create namespace hotel-booking
```

**2. Create ConfigMap & Secrets**
```bash
# Create secrets
kubectl create secret generic db-credentials \
  --from-literal=DB_PASSWORD=$DB_PASSWORD \
  -n hotel-booking

kubectl create secret generic jwt-secret \
  --from-literal=JWT_SECRET=$JWT_SECRET \
  -n hotel-booking

# Create configmap
kubectl create configmap app-config \
  --from-literal=BACKEND_PORT=5000 \
  -n hotel-booking
```

**3. Create Deployments**
```yaml
# File: k8s/backend-deployment.yml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: hotel-backend
  namespace: hotel-booking
spec:
  replicas: 3
  selector:
    matchLabels:
      app: hotel-backend
  template:
    metadata:
      labels:
        app: hotel-backend
    spec:
      containers:
      - name: backend
        image: ghcr.io/YOUR_USERNAME/hotel-booking-system/backend:main
        ports:
        - containerPort: 5000
        env:
        - name: DB_HOST
          value: postgres
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: DB_PASSWORD
        livenessProbe:
          httpGet:
            path: /api/health
            port: 5000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /api/health
            port: 5000
          initialDelaySeconds: 10
          periodSeconds: 5
```

**4. Deploy**
```bash
kubectl apply -f k8s/ -n hotel-booking
```

## 🔐 Securing Deployments

### SSH Key Management
```bash
# Encrypt SSH key
gpg --symmetric deployment_key

# Store encrypted key in repository
# Add passphrase to GitHub Secrets
```

### Database Credentials
```bash
# Never store credentials in code
# Use GitHub Secrets for:
# - DB_PASSWORD
# - JWT_SECRET
# - API_KEYS
# - AWS credentials
```

### HTTPS/TLS
```bash
# Configure reverse proxy with SSL
# Use Let's Encrypt for free certificates
# Configure in nginx/HAProxy

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

## 📊 Monitoring Deployments

### Check Deployment Status
```bash
# View recent deployments
git log --oneline | head -20

# Check GitHub Actions
gh run list --workflow ci-cd.yml

# View deployment logs
gh run view <run-id> --log
```

### Health Checks
```bash
# Backend health
curl http://your-domain/api/health

# Frontend health
curl http://your-domain/health

# Database connectivity
docker exec hotel-db psql -U postgres -c "SELECT version();"
```

### Logs
```bash
# View all logs
docker-compose logs

# View specific service
docker-compose logs backend

# Follow logs
docker-compose logs -f backend

# Filter logs
docker-compose logs | grep ERROR
```

## 🔄 Rollback Procedure

### Quick Rollback
```bash
# Tag previous working version
git tag -a v1.0.1 <previous-commit>
git push origin v1.0.1

# Or checkout previous commit
git checkout <previous-commit>
git push origin HEAD:main

# Images will be rebuilt with old code
```

### Database Rollback
```bash
# Restore from backup
docker-compose exec -T db psql -U postgres < backup.sql

# Or use point-in-time recovery
# (Requires AWS RDS or similar)
```

## 🧪 Pre-Deployment Checklist

- [ ] All tests passing
- [ ] Code reviewed
- [ ] No security warnings
- [ ] Secrets configured
- [ ] Database backups ready
- [ ] Deployment script tested
- [ ] Monitoring configured
- [ ] Rollback plan documented

## 🚀 Deployment Workflow Example

```bash
# 1. Create feature branch
git checkout -b feature/new-feature develop

# 2. Make changes and commit
git add .
git commit -m "Add new feature"

# 3. Push and create PR
git push origin feature/new-feature
# Create PR to develop on GitHub

# 4. PR checks run automatically
# - Tests pass ✓
# - Lint passes ✓
# - Docker builds ✓

# 5. Merge PR to develop
# - Auto-deploys to development environment

# 6. Test in development
# - Verify feature works
# - Check logs and metrics

# 7. Create release PR (develop → main)
# - Triggers full CI/CD pipeline
# - Creates Docker images
# - Prepares for production

# 8. Merge to main
# - Auto-deploys to production
# - Creates GitHub release
# - Sends notifications
```

## 📞 Support & Troubleshooting

### Deployment Failed
1. Check GitHub Actions logs
2. View deployment target logs
3. Verify secrets are set
4. Check network connectivity

### Performance Issues
1. Check resource usage (CPU, memory)
2. View database query logs
3. Check API response times
4. Scale services if needed

### Database Issues
1. Check database connectivity
2. Verify credentials
3. Check storage space
4. Review database logs

## 📚 Additional Resources

- [GitHub Actions Best Practices](https://docs.github.com/en/actions/guides)
- [Docker Deployment](https://docs.docker.com/develop/dev-best-practices/)
- [AWS EC2 Documentation](https://docs.aws.amazon.com/ec2/)
- [Kubernetes Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)
