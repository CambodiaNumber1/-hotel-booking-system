# CI/CD Pipeline Configuration Guide

## 🎯 Overview

This project uses GitHub Actions for complete CI/CD automation:

```
Code Push → Tests → Build → Security Scan → Deploy
```

## 🔄 Pipeline Flow

### Development Flow (develop branch)
```
Feature Branch → Create PR → Checks Run → Merge to develop → Deploy to Dev
     ↓                ↓              ↓                           ↓
   Code          Lint/Test      Pass/Fail          Auto-deploy dev env
```

### Production Flow (main branch)
```
Release Tag → Push to main → Tests → Build → Deploy to Prod → Release
     ↓             ↓           ↓        ↓           ↓             ↓
  Version      Trigger CI/CD   Pass   Images    Production     Tag release
```

## 📋 Prerequisites

### Local Requirements
- Git
- GitHub account
- Docker & Docker Compose
- Node.js 18+
- GitHub CLI (optional, for secret setup)

### Repository Requirements
- GitHub repository
- Branch protection rules (recommended for main)
- Actions enabled
- Container registry enabled

## 🔐 GitHub Secrets Configuration

### 1. Using GitHub CLI

```bash
# Install GitHub CLI
# https://cli.github.com/

# Run setup script
chmod +x setup-github-secrets.sh
./setup-github-secrets.sh

# Follow interactive prompts
```

### 2. Manual Configuration

Go to: **Settings** → **Secrets and variables** → **Actions**

#### Development Secrets
| Secret | Example | Purpose |
|--------|---------|---------|
| `DEV_DB_PASSWORD` | `secure_dev_password` | Dev database password |
| `DEV_JWT_SECRET` | `dev-secret-key-32-chars-minimum` | Dev JWT secret |
| `DEV_GRAFANA_PASSWORD` | `dev_grafana_pass123` | Dev Grafana admin |

#### Production Secrets
| Secret | Example | Purpose |
|--------|---------|---------|
| `PROD_DB_PASSWORD` | `secure_prod_password_very_long` | Prod database password |
| `PROD_JWT_SECRET` | `prod-secret-key-very-long-32-chars-minimum` | Prod JWT secret |
| `PROD_GRAFANA_PASSWORD` | `prod_secure_grafana_pass_123` | Prod Grafana admin |
| `PROD_AWS_ACCESS_KEY_ID` | `AKIA...` | Prod AWS access key |
| `PROD_AWS_SECRET_ACCESS_KEY` | `...secret...` | Prod AWS secret key |

#### Optional Secrets
| Secret | Purpose |
|--------|---------|
| `AWS_ACCESS_KEY_ID` | Dev AWS access key |
| `AWS_SECRET_ACCESS_KEY` | Dev AWS secret key |
| `CODECOV_TOKEN` | Codecov integration |
| `SONAR_TOKEN` | SonarCloud integration |
| `SLACK_WEBHOOK` | Slack notifications |
| `EMAIL_SERVER` | Email server for alerts |
| `EMAIL_PORT` | Email server port |
| `EMAIL_USERNAME` | Email username |
| `EMAIL_PASSWORD` | Email password |
| `SECURITY_EMAIL` | Security team email |

## 🚀 Workflows

### Workflow: CI/CD Pipeline
**File:** `.github/workflows/ci-cd.yml`
**Triggers:** Push to main/develop, PRs to main

#### Jobs:
1. **test** - Run unit tests with coverage
2. **build** - Build and push Docker images
3. **security** - Run Trivy vulnerability scan
4. **deploy-dev** - Deploy to dev (develop only)
5. **deploy-prod** - Deploy to prod (main only)
6. **summary** - Show pipeline summary

#### Environment Variables
```yaml
REGISTRY: ghcr.io
IMAGE_NAME: ${{ github.repository }}
```

### Workflow: PR Checks
**File:** `.github/workflows/pr-check.yml`
**Triggers:** Pull requests to main/develop

#### Jobs:
1. **lint** - Code linting
2. **format** - Format checking
3. **test** - Unit tests
4. **build-test** - Build verification
5. **docker-build** - Docker build test
6. **security** - Security scanning
7. **dependencies** - Dependency audit
8. **quality** - Code quality
9. **comment** - Auto-comment results

### Workflow: Deploy
**File:** `.github/workflows/deploy.yml`
**Triggers:** CI/CD workflow success

#### Jobs:
1. **deploy-to-dev** - Deploy to dev environment
2. **deploy-to-prod** - Deploy to production

### Workflow: Scheduled Jobs
**File:** `.github/workflows/schedule.yml`
**Triggers:** Daily/weekly schedules

#### Jobs:
1. **nightly-security** - Daily security scan (2 AM UTC)
2. **dependency-check** - Weekly dependency check (Monday 3 AM UTC)
3. **benchmark** - Performance benchmarks
4. **reports** - Generate reports

## 🛠️ Configuration Files

### .github/workflows/ci-cd.yml
Main pipeline configuration:
- Test stage: Jest tests, coverage
- Build stage: Docker image build/push
- Security stage: Trivy scanning
- Deploy: Dev and production deployments

**Key Variables:**
```yaml
REGISTRY: ghcr.io
IMAGE_NAME: ${{ github.repository }}
```

**Required Secrets:**
- DEV_DB_PASSWORD, DEV_JWT_SECRET, DEV_GRAFANA_PASSWORD
- PROD_DB_PASSWORD, PROD_JWT_SECRET, PROD_GRAFANA_PASSWORD
- AWS credentials (if deploying to AWS)

### .github/workflows/pr-check.yml
Pull request validation:
- Lint checks
- Unit tests
- Build verification
- Security scanning
- Dependency audit
- Code quality
- Auto-comment with results

### .env.example
Environment variables template:
```
NODE_ENV=production
BACKEND_PORT=5000
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=hotel_booking
JWT_SECRET=your_secret_key
REACT_APP_API_URL=http://localhost:5000/api
PROMETHEUS_RETENTION=30d
GRAFANA_ADMIN_PASSWORD=admin
```

## 📊 Docker Image Registry

### GitHub Container Registry (ghcr.io)

Images are automatically pushed on successful build:

```
Image: ghcr.io/YOUR_USERNAME/hotel-booking-system/backend
Tags:
  - develop (develop branch)
  - main (main branch)
  - sha-{commit_hash} (exact commit)
  - latest (main branch)

Image: ghcr.io/YOUR_USERNAME/hotel-booking-system/frontend
Tags:
  - develop (develop branch)
  - main (main branch)
  - sha-{commit_hash} (exact commit)
  - latest (main branch)
```

### Authentication

```bash
# Generate personal access token
# GitHub → Settings → Developer settings → Personal access tokens

# Login to registry
docker login ghcr.io -u USERNAME -p YOUR_TOKEN

# Pull image
docker pull ghcr.io/USERNAME/hotel-booking-system/backend:develop

# Run image
docker run -p 5000:5000 ghcr.io/USERNAME/hotel-booking-system/backend:develop
```

## 🌳 Branch Strategy

### Main Branch (Production)
- Stable production code
- Auto-deploys to production
- Requires PR review (recommended)
- Creates releases
- Tagged with versions

### Develop Branch (Development)
- Active development
- Auto-deploys to dev environment
- Quick iteration
- Daily builds

### Feature Branches
```bash
# Create feature branch
git checkout -b feature/my-feature develop

# Commit changes
git add .
git commit -m "Add feature"

# Push to GitHub
git push origin feature/my-feature

# Create Pull Request to develop
# → PR checks run automatically
# → Review and merge

# Feature is deployed to dev environment
```

## 🚀 Deployment Configuration

### Development Deployment
- **Trigger:** Push to develop branch
- **Environment:** Development
- **Image:** `ghcr.io/.../backend:develop`
- **Secrets:** DEV_* environment variables
- **Database:** Development PostgreSQL

### Production Deployment
- **Trigger:** Push to main branch
- **Environment:** Production
- **Image:** `ghcr.io/.../backend:main`
- **Secrets:** PROD_* environment variables
- **Database:** Production PostgreSQL

## 🔄 Workflow Triggers

### Push Events
```yaml
on:
  push:
    branches:
      - main
      - develop
```

Runs: `test` → `build` → `security` → `deploy`

### Pull Request Events
```yaml
on:
  pull_request:
    branches:
      - main
      - develop
    types:
      - opened
      - synchronize
      - reopened
```

Runs: `lint` → `test` → `build-test` → `docker-build` → `security`

### Schedule Events
```yaml
on:
  schedule:
    - cron: '0 2 * * *'    # Daily 2 AM UTC
    - cron: '0 3 * * 1'    # Weekly Monday 3 AM UTC
```

## 📊 Monitoring & Debugging

### View Workflow Results
1. Go to: **Actions** tab in GitHub
2. Select workflow run
3. Click job to see logs
4. Check "Annotations" for errors

### Common Issues

#### Tests Fail
```bash
# Run locally first
cd backend
npm install
npm test

# Check database connection
npm test -- --detectOpenHandles
```

#### Docker Build Fails
```bash
# Test build locally
docker build -t test:latest backend/

# Check for missing files
ls -la backend/
```

#### Deployment Fails
- Check deployment script exists
- Verify AWS/deployment credentials
- Check deployment target is accessible

#### Secrets Not Found
- Verify secret names match exactly
- Check repository secrets are set
- Go to: Settings → Secrets and variables → Actions

## 🔒 Security Best Practices

### Secret Management
- ✅ Use GitHub Secrets (never commit secrets)
- ✅ Rotate secrets regularly
- ✅ Use strong, unique passwords
- ✅ Limit secret access to necessary workflows
- ❌ Don't commit .env files
- ❌ Don't hardcode credentials

### Access Control
- ✅ Use protected branches for main
- ✅ Require PR reviews
- ✅ Use branch protection rules
- ✅ Limit deployment access
- ❌ Don't expose secrets in logs
- ❌ Don't commit SSH keys

### Scanning
- ✅ Trivy for vulnerability scanning
- ✅ Dependency audit for packages
- ✅ SonarCloud for code quality
- ✅ Secret scanning enabled

## 📝 Workflow Status Badges

Add to README.md:

```markdown
[![CI/CD Pipeline](https://github.com/YOUR_USERNAME/hotel-booking-system/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/YOUR_USERNAME/hotel-booking-system/actions)
[![PR Checks](https://github.com/YOUR_USERNAME/hotel-booking-system/actions/workflows/pr-check.yml/badge.svg)](https://github.com/YOUR_USERNAME/hotel-booking-system/actions)
```

## 🎯 First Time Setup

1. **Create GitHub Repository**
   ```bash
   git init
   git remote add origin https://github.com/YOUR_USERNAME/hotel-booking-system.git
   ```

2. **Configure Secrets**
   ```bash
   chmod +x setup-github-secrets.sh
   ./setup-github-secrets.sh
   ```

3. **Push Code**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push -u origin develop
   ```

4. **Monitor First Run**
   - Go to Actions tab
   - Watch workflow run
   - Check logs for any errors

5. **Configure Deployment** (optional)
   - Add deployment script
   - Configure AWS/server credentials
   - Test deployment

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
6. ✅ Setup monitoring dashboards
