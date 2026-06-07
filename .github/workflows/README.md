# GitHub Actions CI/CD Configuration Guide

## 📋 Overview

This directory contains GitHub Actions workflows for the Hotel Booking System CI/CD pipeline.

### Workflows

1. **ci-cd.yml** - Main pipeline
   - Triggers: Push to main/develop, Pull requests
   - Jobs: Test, Build, Security, Deploy

2. **pr-check.yml** - Pull request checks
   - Triggers: Pull requests to main/develop
   - Jobs: Lint, Format, Test, Build, Docker, Security

3. **deploy.yml** - Deployment pipeline
   - Triggers: CI/CD workflow success
   - Jobs: Deploy to dev/prod, Notifications

4. **schedule.yml** - Scheduled jobs
   - Triggers: Daily/weekly schedules
   - Jobs: Security scan, Dependency check, Benchmarks

## 🔐 GitHub Secrets Setup

Required secrets for CI/CD pipelines:

### Development Secrets
```
DEV_DB_PASSWORD          # PostgreSQL password for dev
DEV_JWT_SECRET           # JWT secret key for dev
DEV_GRAFANA_PASSWORD     # Grafana admin password for dev
AWS_ACCESS_KEY_ID        # AWS credentials for dev
AWS_SECRET_ACCESS_KEY    # AWS credentials for dev
```

### Production Secrets
```
PROD_DB_PASSWORD         # PostgreSQL password for prod
PROD_JWT_SECRET          # JWT secret key for prod
PROD_GRAFANA_PASSWORD    # Grafana admin password for prod
PROD_AWS_ACCESS_KEY_ID   # AWS credentials for prod
PROD_AWS_SECRET_ACCESS_KEY  # AWS credentials for prod
```

### Optional Secrets
```
CODECOV_TOKEN            # Codecov integration
SONAR_TOKEN              # SonarCloud integration
SLACK_WEBHOOK            # Slack notifications
GITHUB_TOKEN             # GitHub token (auto-generated)
EMAIL_SERVER             # Email server for alerts
EMAIL_PORT               # Email server port
EMAIL_USERNAME           # Email username
EMAIL_PASSWORD           # Email password
SECURITY_EMAIL           # Email for security alerts
```

### Setting Up Secrets

1. Go to: **Settings** → **Secrets and variables** → **Actions**
2. Click **New repository secret**
3. Enter secret name and value
4. Click **Add secret**

**Never commit secrets to git!**

## 🚀 Workflow Triggers

### CI/CD Pipeline (ci-cd.yml)
```yaml
Triggers:
  - Push to main branch
  - Push to develop branch
  - Pull requests to main
  
Jobs:
  ✅ Test (unit tests, coverage)
  ✅ Build (Docker images)
  ✅ Security (Trivy scanning)
  ✅ Deploy-Dev (develop branch)
  ✅ Deploy-Prod (main branch)
```

### PR Checks (pr-check.yml)
```yaml
Triggers:
  - Pull requests to main
  - Pull requests to develop
  - PR opened/synchronized/reopened
  
Jobs:
  ✅ Lint (code linting)
  ✅ Format (code formatting)
  ✅ Test (unit tests)
  ✅ Build-Test (build verification)
  ✅ Docker-Build (Docker build test)
  ✅ Security (security scan)
  ✅ Dependencies (dependency check)
  ✅ Quality (code quality)
  ✅ Comment (PR comment with results)
```

### Deploy (deploy.yml)
```yaml
Triggers:
  - CI/CD workflow success
  
Jobs:
  ✅ Deploy-Dev (develop branch success)
  ✅ Deploy-Prod (main branch success)
```

### Schedule (schedule.yml)
```yaml
Triggers:
  - Daily at 2 AM UTC (security scan)
  - Weekly Monday 3 AM UTC (dependency check)
  
Jobs:
  ✅ Nightly-Security (full security scan)
  ✅ Dependency-Check (update check)
  ✅ Benchmark (performance testing)
  ✅ Reports (report generation)
```

## 📊 Workflow Status Badges

Add to README.md:

```markdown
![CI/CD Pipeline](https://github.com/YOUR_USERNAME/Hotel-Booking-System/workflows/CI%2FCD%20Pipeline/badge.svg)
![PR Checks](https://github.com/YOUR_USERNAME/Hotel-Booking-System/workflows/Pull%20Request%20Checks/badge.svg)
```

## 🔄 Branch Strategy

### develop
- Default development branch
- Auto-deploys to development environment
- PR checks enabled
- Allows fast iterations

### main
- Production release branch
- Auto-deploys to production
- Requires PR review (recommended)
- Tagged with release versions

### Feature Branches
```bash
# Create feature branch
git checkout -b feature/feature-name develop

# Push and create PR to develop
git push origin feature/feature-name
```

## 🐳 Docker Image Registry

Images are pushed to GitHub Container Registry (ghcr.io):

```
ghcr.io/YOUR_USERNAME/Hotel-Booking-System/backend:develop
ghcr.io/YOUR_USERNAME/Hotel-Booking-System/frontend:develop
ghcr.io/YOUR_USERNAME/Hotel-Booking-System/backend:main
ghcr.io/YOUR_USERNAME/Hotel-Booking-System/frontend:main
```

### Pulling Images Locally

```bash
# Authenticate to ghcr.io
echo $CR_PAT | docker login ghcr.io -u USERNAME --password-stdin

# Pull image
docker pull ghcr.io/YOUR_USERNAME/Hotel-Booking-System/backend:develop

# Tag and run
docker tag ghcr.io/YOUR_USERNAME/Hotel-Booking-System/backend:develop hotel-backend:latest
docker run -p 5000:5000 hotel-backend:latest
```

## 📝 Custom Deployment

To use the deployment workflows, add your deployment script:

### Option 1: Ansible Playbook
```bash
# Create deployment playbook
ansible-playbook deploy-dev.yml
ansible-playbook deploy-prod.yml
```

### Option 2: Kubernetes
```bash
# Replace in deploy.yml
kubectl apply -f k8s/dev/
kubectl apply -f k8s/prod/
```

### Option 3: SSH Deployment
```bash
# Add SSH key to GitHub Secrets
ssh-keyscan your-server.com >> ~/.ssh/known_hosts
ssh user@your-server.com 'cd /app && docker-compose pull && docker-compose up -d'
```

## 🧪 Running Tests Locally

Before pushing, run tests locally:

```bash
# Backend tests
cd backend
npm install
npm test

# Frontend build
cd frontend
npm install
npm run build
```

## 🔍 Viewing Workflow Results

1. Go to: **Actions** tab in GitHub
2. Select workflow run
3. Click on job to see logs
4. Check "Summary" for overview

## 📧 Notifications

### Email Alerts
- Security scan failures
- Deployment failures
- Configure in GitHub Secrets

### Slack Notifications
1. Create Slack webhook: https://api.slack.com/apps
2. Add SLACK_WEBHOOK to GitHub Secrets
3. Workflows automatically send notifications

### GitHub Notifications
- Default notifications for workflow failures
- Configure in: Settings → Notifications

## 🐛 Troubleshooting

### Workflow Failed
1. Check workflow logs (Actions → Workflow run)
2. Look for error messages
3. Common issues:
   - Missing secrets
   - Dependency installation failure
   - Docker build failure
   - Test failure

### Docker Build Fails
```bash
# Check Dockerfile locally
docker build -t test:latest .

# Verify build context
ls -la backend/
```

### Tests Fail
```bash
# Run tests locally
cd backend
npm install
npm test

# Check database connection
npm test -- --detectOpenHandles
```

### Deployment Fails
- Check deployment script/command
- Verify environment variables
- Check AWS credentials
- Verify deployment target

## ✅ Checklist

- [ ] GitHub Secrets configured
- [ ] Workflows visible in Actions tab
- [ ] Push to develop triggers CI/CD
- [ ] PR to main triggers checks
- [ ] Docker images pushing to registry
- [ ] Deployment scripts configured
- [ ] Notifications working

## 📚 Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [GitHub Container Registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry)
- [Docker Documentation](https://docs.docker.com/)
- [GitHub Secrets](https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions)

## 🚀 Next Steps

1. ✅ Configure GitHub Secrets
2. ✅ Push to repository
3. ✅ Monitor first workflow run
4. ✅ Setup deployment targets
5. ✅ Configure notifications
