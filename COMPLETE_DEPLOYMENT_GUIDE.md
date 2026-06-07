# Hotel Booking System - Complete Deployment Guide

## 🚀 Production Deployment Checklist

A complete guide to deploying the Hotel Booking System from development to production.

## 📋 Pre-Deployment

### 1. AWS Account Setup
- [ ] AWS account created
- [ ] IAM user with EC2, S3, VPC permissions
- [ ] AWS CLI configured
- [ ] EC2 key pair created in ap-southeast-1

### 2. Repository Setup
- [ ] Code pushed to GitHub
- [ ] GitHub Secrets configured (DB passwords, JWT key)
- [ ] Branches created (main, develop)
- [ ] Branch protection rules enabled

### 3. Infrastructure Preparation
- [ ] Terraform installed (>= 1.0)
- [ ] AWS provider credentials configured
- [ ] variables.tfvars created
- [ ] terraform.tfvars updated with production values

### 4. Container Registry
- [ ] GitHub Container Registry enabled
- [ ] Personal access token created
- [ ] Container registry authenticated locally

## 🏗️ Phase 1: Infrastructure Provisioning

### Step 1: Create EC2 Key Pair
```bash
# Generate key pair
aws ec2 create-key-pair --key-name hotel-booking-prod \
  --region ap-southeast-1 \
  --query 'KeyMaterial' --output text > hotel-booking-prod.pem

# Secure permissions
chmod 400 hotel-booking-prod.pem
```

### Step 2: Initialize Terraform
```bash
cd infrastructure

# Initialize backend
terraform init

# Format and validate
terraform fmt -recursive
terraform validate
```

### Step 3: Plan Infrastructure
```bash
# Create production tfvars
cat > terraform.tfvars << EOF
aws_region              = "ap-southeast-1"
environment             = "prod"
instance_type           = "t2.small"
key_name                = "hotel-booking-prod"
root_volume_size        = 50
enable_detailed_monitoring = true

# Restrict access to your IP
allowed_ssh_cidr        = ["YOUR_OFFICE_IP/32"]
allowed_monitoring_cidr = ["YOUR_OFFICE_IP/32"]

tags = {
  Project     = "HotelBookingSystem"
  Environment = "production"
  Owner       = "DevOps Team"
}
EOF

# Plan infrastructure
terraform plan -out=tfplan
```

### Step 4: Apply Infrastructure
```bash
# Review plan output carefully
terraform apply tfplan

# Save outputs
terraform output > outputs.txt
```

### Step 5: Verify Deployment
```bash
# Get Elastic IP
ELASTIC_IP=$(terraform output -raw elastic_ip)
echo "Instance IP: $ELASTIC_IP"

# Wait for EC2 to initialize (3-5 minutes)
sleep 300

# SSH into instance
ssh -i hotel-booking-prod.pem ubuntu@$ELASTIC_IP

# Check user data logs
tail -f /var/log/user-data.log
```

## 🐳 Phase 2: Application Deployment

### Step 1: Clone Repository
```bash
# SSH into instance (from previous step)
ssh -i hotel-booking-prod.pem ubuntu@$ELASTIC_IP

# Clone repository
cd /opt/hotel-booking-system
git clone https://github.com/YOUR_ORG/hotel-booking-system.git .
```

### Step 2: Configure Environment
```bash
# Create production .env
cat > .env << 'EOF'
# Environment
NODE_ENV=production
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hotel_booking
DB_USER=postgres
DB_PASSWORD=$(openssl rand -base64 32)

# JWT
JWT_SECRET=$(openssl rand -base64 32)
JWT_EXPIRE=24h

# Frontend
REACT_APP_API_URL=https://your-domain.com/api

# Monitoring
PROMETHEUS_PORT=9090
GRAFANA_PORT=3001
GRAFANA_ADMIN_PASSWORD=$(openssl rand -base64 16)

# Application
LOG_LEVEL=info
CORS_ORIGIN=https://your-domain.com
EOF

# Secure permissions
chmod 600 .env
```

### Step 3: Start Docker Compose
```bash
# Ensure docker-compose.yml and all services are present
docker-compose up -d

# Wait for services to start
sleep 30

# Verify services
docker-compose ps
```

### Step 4: Initialize Database
```bash
# Create database and schema
docker-compose exec backend npm run db:init

# Verify database connection
docker-compose exec backend node -e "require('./src/config/database').query('SELECT NOW()')"
```

### Step 5: Run Tests
```bash
# Run test suite
docker-compose exec backend npm test

# Check coverage
docker-compose exec backend npm run test:coverage
```

## 🔒 Phase 3: Security Hardening

### Step 1: Configure SSL/HTTPS
```bash
# Install Certbot and generate certificate
docker run -it --rm -v /etc/letsencrypt:/etc/letsencrypt certbot certbot certonly --standalone \
  -d your-domain.com -d www.your-domain.com

# Update nginx.conf with certificate paths
```

### Step 2: Update Security Groups
```bash
# Run from local machine (not SSH)
cd infrastructure

# Update allowed IPs to restrict access
terraform apply -var="allowed_ssh_cidr=[\"YOUR_IP/32\"]"
```

### Step 3: Configure Firewall
```bash
# SSH into instance
ssh -i hotel-booking-prod.pem ubuntu@$ELASTIC_IP

# Enable UFW firewall
sudo ufw enable
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw status
```

### Step 4: Set up Automated Backups
```bash
# Create backup script
cat > /opt/backup.sh << 'BACKUPEOF'
#!/bin/bash
DATE=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="/opt/backups"
mkdir -p $BACKUP_DIR

# Backup database
docker-compose exec -T db pg_dump -U postgres hotel_booking | gzip > $BACKUP_DIR/db-$DATE.sql.gz

# Upload to S3
aws s3 cp $BACKUP_DIR/db-$DATE.sql.gz s3://YOUR_S3_BUCKET/backups/

# Keep only 7 days of local backups
find $BACKUP_DIR -mtime +7 -delete
BACKUPEOF

chmod +x /opt/backup.sh

# Create cron job
(crontab -l 2>/dev/null; echo "0 2 * * * /opt/backup.sh") | crontab -
```

## 📊 Phase 4: Monitoring & Alerting

### Step 1: Access Monitoring
```bash
# Get Grafana credentials from environment
ssh -i hotel-booking-prod.pem ubuntu@$ELASTIC_IP
grep GRAFANA /opt/hotel-booking-system/.env
```

### Step 2: Access Grafana
```
URL: http://<elastic-ip>:3001
Default credentials saved in .env
```

### Step 3: Configure Alerts
```bash
# SSH into instance
docker-compose exec grafana grafana-cli admin create-org --name "Hotel Booking System"

# Configure notification channels
# - Email alerts
# - Slack webhook
# - PagerDuty integration
```

### Step 4: Set Up Prometheus
```bash
# Access Prometheus
# URL: http://<elastic-ip>:9090

# Create alerting rules (optional)
cat > /opt/alert_rules.yml << 'ALERTEOF'
groups:
  - name: api_alerts
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status_code=~"[45].."}[5m]) > 0.05
        for: 1m
ALERTEOF
```

## 🧪 Phase 5: Application Verification

### Step 1: Health Checks
```bash
# API health
curl https://your-domain.com/api/health

# Metrics endpoint
curl https://your-domain.com/metrics

# Frontend
curl -I https://your-domain.com
```

### Step 2: Functional Testing
```bash
# Register user
curl -X POST https://your-domain.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"TestPass123","firstName":"Test","lastName":"User"}'

# Login
curl -X POST https://your-domain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"TestPass123"}'

# Browse rooms
curl https://your-domain.com/api/rooms
```

### Step 3: Load Testing (Optional)
```bash
# Using Apache Bench
ab -n 1000 -c 10 https://your-domain.com/api/rooms

# Using hey
go get -u github.com/rakyll/hey
hey -n 1000 -c 10 https://your-domain.com/api/rooms
```

## 📈 Phase 6: Performance Optimization

### Step 1: Database Optimization
```bash
# SSH into instance
docker-compose exec backend psql -U postgres -d hotel_booking

-- Create indexes
CREATE INDEX idx_bookings_check_in ON bookings(check_in_date);
CREATE INDEX idx_bookings_check_out ON bookings(check_out_date);
CREATE INDEX idx_users_email ON users(email);

-- Analyze
ANALYZE;
```

### Step 2: Application Caching
```bash
# Add Redis to docker-compose.yml
# Update application to use caching
docker-compose restart backend
```

### Step 3: CDN Configuration (Optional)
```bash
# Use CloudFront for static assets
# Update REACT_APP_API_URL to use CDN
```

## 🔄 Phase 7: Continuous Integration/Deployment

### Step 1: Configure GitHub Actions
- [ ] Verify CI/CD workflows in .github/workflows/
- [ ] Test push to develop branch
- [ ] Test PR to main branch
- [ ] Verify auto-deployment

### Step 2: Set Up Slack Notifications
```bash
# Add Slack webhook to GitHub Secrets
# GitHub Settings → Secrets and variables → Actions
# Add: SLACK_WEBHOOK_URL
```

### Step 3: Configure Deployment Notifications
```bash
# Update .github/workflows/deploy.yml
# - Add Slack notifications
# - Add email notifications
# - Add PagerDuty integration
```

## 📋 Post-Deployment Tasks

### Step 1: Documentation
- [ ] Document deployment procedures
- [ ] Create runbooks for common issues
- [ ] Document passwords in secure location
- [ ] Create incident response procedures

### Step 2: Monitoring Setup
- [ ] Configure CloudWatch dashboards
- [ ] Set up SNS topics for alerts
- [ ] Configure email/Slack notifications
- [ ] Create PagerDuty escalation policies

### Step 3: Backup Verification
- [ ] Test backup restore procedure
- [ ] Verify S3 bucket access
- [ ] Document backup location
- [ ] Create backup recovery runbook

### Step 4: Access Control
- [ ] Remove hardcoded credentials
- [ ] Configure IAM roles properly
- [ ] Set up Bastion host (optional)
- [ ] Enable AWS SSM Session Manager

### Step 5: Compliance & Audit
- [ ] Enable CloudTrail logging
- [ ] Configure VPC Flow Logs
- [ ] Set up Config rules
- [ ] Document compliance requirements

## 🚨 Rollback Procedure

If issues occur after deployment:

### Quick Rollback
```bash
# SSH into instance
ssh -i hotel-booking-prod.pem ubuntu@$ELASTIC_IP

# Stop services
docker-compose down

# Revert to previous version
git checkout main~1

# Restart
docker-compose up -d
```

### Full Infrastructure Rollback
```bash
# Local machine
cd infrastructure

# Destroy current stack
terraform destroy

# Re-deploy previous version
terraform apply
```

## 📊 Maintenance Schedule

### Daily
- [ ] Monitor dashboards
- [ ] Check error logs
- [ ] Verify backup completion

### Weekly
- [ ] Review metrics trends
- [ ] Update dependencies (if applicable)
- [ ] Test disaster recovery

### Monthly
- [ ] Security updates
- [ ] Dependency updates
- [ ] Performance optimization
- [ ] Cost analysis

### Quarterly
- [ ] Full system audit
- [ ] Capacity planning
- [ ] Security assessment
- [ ] Disaster recovery drill

## 🎯 Success Criteria

Deployment is successful when:
- ✅ All services are running
- ✅ API endpoints respond correctly
- ✅ Frontend loads without errors
- ✅ Metrics are being collected
- ✅ Alerts are configured
- ✅ Backups are working
- ✅ SSL certificate is valid
- ✅ Performance meets SLOs
- ✅ All tests pass
- ✅ Monitoring shows healthy status

## 📞 Support

For issues during deployment:

1. **Check logs**
   ```bash
   docker-compose logs -f backend
   tail -f /var/log/user-data.log
   ```

2. **Review documentation**
   - README.md files in each directory
   - Phase-specific guides
   - Terraform documentation

3. **Check AWS console**
   - EC2 status and system logs
   - Security group rules
   - IAM permissions

4. **Contact DevOps team**
   - Provide error messages
   - Include logs
   - Document reproduction steps

---

**Complete deployment guide ready! 🚀**

Follow this guide step-by-step for successful production deployment.
