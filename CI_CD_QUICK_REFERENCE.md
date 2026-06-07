# Quick Reference: CI/CD Pipeline

## 🚀 Developer Quick Start

### Initial Setup
```bash
# 1. Clone repository
git clone https://github.com/YOUR_USERNAME/hotel-booking-system.git
cd hotel-booking-system

# 2. Create environment file
cp .env.example .env
# Edit .env with your values

# 3. Install dependencies
npm install --prefix backend
npm install --prefix frontend

# 4. Run tests locally
npm test --prefix backend

# 5. Build Docker images
docker-compose build
```

### Development Workflow
```bash
# 1. Create feature branch
git checkout -b feature/my-feature develop

# 2. Make changes and commit
git add .
git commit -m "Add feature"

# 3. Push branch
git push origin feature/my-feature

# 4. Create Pull Request on GitHub

# 5. Wait for PR checks (lint, test, build)

# 6. Merge to develop (auto-deploys to dev)

# 7. Test in development environment
curl http://dev.hotel-booking.local/api/health

# 8. When ready, create release PR (develop → main)

# 9. Merge to main (auto-deploys to production)
```

### Useful Commands
```bash
# View workflow status
gh run list --workflow ci-cd.yml

# View workflow details
gh run view <run-id>

# View workflow logs
gh run view <run-id> --log

# Re-run failed workflow
gh run rerun <run-id>

# Cancel running workflow
gh run cancel <run-id>

# View deployments
gh deployment list --repo YOUR_USERNAME/hotel-booking-system
```

## 📊 Pipeline Overview

### Triggers
| Event | Workflow | Environment |
|-------|----------|-------------|
| Push to develop | CI/CD | Tests → Build → Deploy Dev |
| Push to main | CI/CD | Tests → Build → Deploy Prod |
| PR to main/develop | PR Checks | Lint → Test → Build |
| Daily 2 AM UTC | Schedule | Security Scan |
| Monday 3 AM UTC | Schedule | Dependency Check |

### Time Estimates
- PR Checks: ~5-10 minutes
- CI/CD Pipeline: ~15-20 minutes
- Security Scan: ~3-5 minutes
- Full Dev Deploy: ~10 minutes
- Full Prod Deploy: ~15 minutes

## ✅ Branch Strategy

### develop (Development)
```
Your Code → PR → Checks Run → Merge → Auto Deploy Dev
```
- Auto-deploy to development
- Quick iteration
- Testing playground

### main (Production)
```
Release → Checks Run → Merge → Auto Deploy Prod → Release Tag
```
- Production code
- Auto-deploy to production
- Creates releases

### Feature Branches
```
git checkout -b feature/name develop
# ... make changes ...
git push origin feature/name
# Create PR to develop
```

## 🔐 Required Secrets

**Set these in GitHub Settings → Secrets:**

Development:
- `DEV_DB_PASSWORD`
- `DEV_JWT_SECRET`
- `DEV_GRAFANA_PASSWORD`

Production:
- `PROD_DB_PASSWORD`
- `PROD_JWT_SECRET`
- `PROD_GRAFANA_PASSWORD`

Optional:
- `AWS_ACCESS_KEY_ID` (if deploying to AWS)
- `CODECOV_TOKEN` (for coverage tracking)
- `SLACK_WEBHOOK` (for notifications)

## 🐳 Docker Images

Images automatically pushed to `ghcr.io`:

```
ghcr.io/YOUR_USERNAME/hotel-booking-system/backend:develop
ghcr.io/YOUR_USERNAME/hotel-booking-system/frontend:develop
ghcr.io/YOUR_USERNAME/hotel-booking-system/backend:main
ghcr.io/YOUR_USERNAME/hotel-booking-system/frontend:main
```

Pull locally:
```bash
docker pull ghcr.io/YOUR_USERNAME/hotel-booking-system/backend:develop
docker run -p 5000:5000 ghcr.io/YOUR_USERNAME/hotel-booking-system/backend:develop
```

## 📝 PR Checklist

Before creating PR:
```
- [ ] Tests pass locally: npm test --prefix backend
- [ ] No linting errors: npm run lint --prefix backend
- [ ] Code builds: npm run build --prefix frontend
- [ ] Docker builds: docker-compose build
- [ ] Branch is up to date: git pull origin develop
- [ ] Commit message is clear
- [ ] No secrets in code: grep -r "password" --include="*.js" --exclude-dir=node_modules
```

## 🐛 Troubleshooting

### Tests Failed
```bash
# Run locally
npm test --prefix backend

# Check database
docker-compose ps db

# Check logs
docker-compose logs backend
```

### Build Failed
```bash
# Check Dockerfile
docker build -t test:latest backend/

# Check dependencies
npm install --prefix backend

# Check for missing files
ls -la backend/src/
```

### Deploy Failed
```bash
# Check secrets
gh secret list

# Check deployment logs
gh run view <run-id> --log

# Verify target is reachable
curl https://your-domain/api/health
```

### Docker Push Failed
```bash
# Login to registry
docker login ghcr.io -u USERNAME -p TOKEN

# Check image exists
docker images | grep hotel

# Manually push
docker tag hotel-backend:latest ghcr.io/USERNAME/hotel-booking-system/backend:latest
docker push ghcr.io/USERNAME/hotel-booking-system/backend:latest
```

## 📊 Monitoring

### View Workflow Results
- GitHub → Actions tab
- Select workflow
- Click on job to see logs

### Check Deployment
```bash
# Frontend
curl http://your-domain/health

# Backend
curl http://your-domain/api/health

# Database
docker-compose exec db psql -U postgres -c "SELECT 1"
```

### View Logs
```bash
# Docker
docker-compose logs -f backend

# GitHub Actions
gh run view <run-id> --log

# Specific service
docker-compose logs backend | tail -20
```

## 🔄 Common Tasks

### Push a Hotfix
```bash
# 1. Fix bug in develop or feature branch
git checkout -b hotfix/bug-name develop
# ... make fix ...
git push origin hotfix/bug-name

# 2. Create PR to develop
# 3. Merge after checks pass
# 4. Cherry-pick to main if needed
```

### Roll Back Production
```bash
# 1. Go to GitHub Actions
# 2. Find bad deployment run
# 3. Go to commits
# 4. Check out previous commit
git checkout main
git reset --hard <previous-commit>
git push origin main

# 2. Workflow auto-runs with old code
```

### Deploy Hotfix to Prod
```bash
# 1. Fix in develop
# 2. Cherry-pick to main
git checkout main
git cherry-pick <commit-hash>
git push origin main

# 3. Production auto-deploys
```

### Merge Develop to Main
```bash
git checkout main
git pull origin main
git merge develop
git push origin main
```

## 📞 Getting Help

### Check Logs
```bash
# GitHub Actions
https://github.com/YOUR_USERNAME/hotel-booking-system/actions

# Docker
docker-compose logs [service]

# SSH to server
ssh user@server.com
docker-compose logs backend
```

### Community Resources
- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [Docker Docs](https://docs.docker.com/)
- [Node.js Best Practices](https://nodejs.org/en/docs/)

## 🎯 What's Next?

1. ✅ Configure GitHub Secrets
2. ✅ Push to repository
3. ✅ Monitor first workflow run
4. ⬜ Setup deployment target (AWS/VPS)
5. ⬜ Configure monitoring dashboards
6. ⬜ Setup notifications (Slack/Email)
