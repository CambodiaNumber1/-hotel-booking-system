# Git Initialization & Commit History - 25+ Commands

## Complete Git Workflow Setup for Hotel Booking System

This guide provides exact commands to initialize a Git repository and create a complete commit history for the Hotel Booking System project.

---

## PHASE 1: Repository Initialization

### Command 1: Initialize Git Repository
```bash
cd "Hotel Booking System DevOps Project"
git init
```

### Command 2: Configure Git User (if not already set globally)
```bash
git config user.name "Your Name"
git config user.email "your.email@example.com"
```

### Command 3: Create .gitignore
```bash
# Already created, add to Git:
git add .gitignore
git commit -m "chore: add gitignore for Node.js, React, and Docker"
```

### Command 4: Add .github/pull_request_template.md
```bash
git add .github/pull_request_template.md
git commit -m "docs: add pull request template with comprehensive checklist"
```

### Command 5: Add Git Workflow Guide
```bash
git add GIT_WORKFLOW_GUIDE.md
git commit -m "docs: add Git workflow guide and branch protection rules"
```

---

## PHASE 2: Backend API Implementation Commits

### Command 6: Add Backend Project Structure
```bash
git add backend/package.json backend/package-lock.json backend/.env.example
git commit -m "feat(backend): initialize Node.js/Express project structure"
```

### Command 7: Add Backend Source Code
```bash
git add backend/src/
git commit -m "feat(backend): implement Express API with 20+ endpoints (auth, rooms, bookings)"
```

### Command 8: Add Backend Configuration
```bash
git add backend/src/config/
git commit -m "feat(backend): add database and authentication configuration"
```

### Command 9: Add Backend Tests
```bash
git add backend/tests/
git commit -m "test(backend): add comprehensive Jest test suite (50+ tests, 60% coverage)"
```

### Command 10: Add Backend Dockerfile
```bash
git add backend/Dockerfile
git commit -m "ci(docker): add multi-stage backend Dockerfile with health checks"
```

---

## PHASE 3: Frontend Implementation Commits

### Command 11: Add Frontend Project Structure
```bash
git add frontend/package.json frontend/package-lock.json frontend/.env.example
git commit -m "feat(frontend): initialize React 18 project with routing"
```

### Command 12: Add Frontend Components
```bash
git add frontend/src/components/
git commit -m "feat(frontend): add reusable React components"
```

### Command 13: Add Frontend Pages
```bash
git add frontend/src/pages/
git commit -m "feat(frontend): add 6 responsive pages (Login, Register, Rooms, BookRoom, MyBookings, Admin)"
```

### Command 14: Add Frontend State Management
```bash
git add frontend/src/context/
git commit -m "feat(frontend): implement Context API state management"
```

### Command 15: Add Frontend Dockerfile
```bash
git add frontend/Dockerfile frontend/nginx.conf
git commit -m "ci(docker): add multi-stage frontend Dockerfile with Nginx"
```

---

## PHASE 4: Docker & Containerization Commits

### Command 16: Add Docker Compose Files
```bash
git add docker-compose.yml docker-compose.prod.yml docker-compose.dev.yml
git commit -m "ci(docker): add docker-compose orchestration (5 services)"
```

### Command 17: Add Docker Helper Scripts
```bash
git add scripts/docker-*.sh
git commit -m "ci(docker): add helper scripts for Docker management"
```

### Command 18: Add Monitoring Configuration
```bash
git add monitoring/prometheus.yml monitoring/grafana/
git commit -m "infra(monitoring): add Prometheus and Grafana configuration"
```

---

## PHASE 5: CI/CD Pipeline Commits

### Command 19: Add GitHub Actions CI/CD Workflow
```bash
git add .github/workflows/ci-cd.yml
git commit -m "ci(github-actions): add main CI/CD pipeline with testing, building, deployment"
```

### Command 20: Add GitHub Actions PR Check Workflow
```bash
git add .github/workflows/pr-check.yml
git commit -m "ci(github-actions): add PR validation workflow (lint, test, security)"
```

### Command 21: Add GitHub Actions Deploy Workflow
```bash
git add .github/workflows/deploy.yml
git commit -m "ci(github-actions): add automated deployment workflow"
```

### Command 22: Add GitHub Actions Schedule Workflow
```bash
git add .github/workflows/schedule.yml
git commit -m "ci(github-actions): add scheduled security and dependency checks"
```

---

## PHASE 6: Infrastructure & Monitoring Commits

### Command 23: Add Terraform Infrastructure
```bash
git add infrastructure/
git commit -m "infra(terraform): add AWS infrastructure as code (EC2, VPC, S3, IAM)"
```

### Command 24: Add Terraform Variables
```bash
git add infrastructure/variables.tf infrastructure/terraform.tfvars
git commit -m "infra(terraform): add Terraform configuration and variables"
```

### Command 25: Add Kubernetes Manifests
```bash
git add k8s/
git commit -m "devops(kubernetes): add Kubernetes manifests (namespace, deployment, service, RBAC)"
```

---

## PHASE 7: Deployment Scripts Commits

### Command 26: Add Deployment Scripts
```bash
git add scripts/deploy.sh scripts/rollback.sh
git commit -m "devops(deployment): add zero-downtime deployment and rollback scripts (300+ lines)"
```

### Command 27: Add Documentation
```bash
git add PHASE_*.md COMPLETE_DEPLOYMENT_GUIDE.md DOCKER_SETUP.md MONITORING_GUIDE.md
git commit -m "docs: add comprehensive phase documentation and deployment guides"
```

### Command 28: Add README and Project Summary
```bash
git add README.md README_NEW.md FINAL_PROJECT_STATUS.md PROJECT_COMPLETION_SUMMARY.md
git commit -m "docs: add comprehensive README and project completion summary"
```

---

## Creating Remote Repository

### Command 29: Add Remote Repository
```bash
# Create repository on GitHub first (https://github.com/new)
git remote add origin https://github.com/your-org/hotel-booking-system.git
```

### Command 30: Verify Remote
```bash
git remote -v
```

---

## Branch Creation

### Command 31: Create develop Branch
```bash
git branch develop
git push -u origin develop
```

### Command 32: Create feature/backend Branch
```bash
git checkout -b feature/backend
git push -u origin feature/backend
```

### Command 33: Create feature/frontend Branch
```bash
git checkout -b feature/frontend
git push -u origin feature/frontend
```

### Command 34: Create feature/docker Branch
```bash
git checkout -b feature/docker
git push -u origin feature/docker
```

### Command 35: Create feature/cicd Branch
```bash
git checkout -b feature/cicd
git push -u origin feature/cicd
```

### Command 36: Create feature/monitoring Branch
```bash
git checkout -b feature/monitoring
git push -u origin feature/monitoring
```

### Command 37: Create feature/terraform Branch
```bash
git checkout -b feature/terraform
git push -u origin feature/terraform
```

### Command 38: Return to Main Branch
```bash
git checkout main
```

---

## Initial Push to Remote

### Command 39: Push Main Branch
```bash
git push -u origin main
```

### Command 40: Push All Branches
```bash
git push --all
```

### Command 41: Push All Tags
```bash
git push --tags
```

---

## Viewing History

### Command 42: View Commit Log (One Line)
```bash
git log --oneline
```

### Command 43: View Commit Log (Detailed)
```bash
git log --pretty=format:"%h - %an, %ar : %s"
```

### Command 44: View Commit Graph
```bash
git log --graph --oneline --all
```

### Command 45: View Branches
```bash
git branch -a
```

---

## Complete Setup Script (All-in-One)

### Command 46: Execute All Commands at Once

Create a file `git-setup.sh`:

```bash
#!/bin/bash

set -e

echo "=========================================="
echo "Hotel Booking System - Git Setup"
echo "=========================================="
echo ""

# Step 1: Initialize repository
echo "1. Initializing Git repository..."
git init
git config user.name "Development Team"
git config user.email "dev@hotelBooking.com"
echo "✓ Repository initialized"
echo ""

# Step 2: Add initial files
echo "2. Adding .gitignore..."
git add .gitignore
git commit -m "chore: add gitignore for Node.js, React, and Docker"
echo "✓ .gitignore committed"
echo ""

# Step 3: Add GitHub templates
echo "3. Adding GitHub templates..."
git add .github/pull_request_template.md
git commit -m "docs: add pull request template with comprehensive checklist"
echo "✓ PR template committed"
echo ""

# Step 4: Add workflow documentation
echo "4. Adding Git workflow guide..."
git add GIT_WORKFLOW_GUIDE.md
git commit -m "docs: add Git workflow guide and branch protection rules"
echo "✓ Workflow guide committed"
echo ""

# Step 5: Backend commits
echo "5. Adding Backend implementation..."
git add backend/
git commit -m "feat(backend): implement Express API with 20+ endpoints"
echo "✓ Backend committed"
echo ""

# Step 6: Frontend commits
echo "6. Adding Frontend implementation..."
git add frontend/
git commit -m "feat(frontend): implement React SPA with 6 pages"
echo "✓ Frontend committed"
echo ""

# Step 7: Docker commits
echo "7. Adding Docker configuration..."
git add docker-compose*.yml
git add scripts/docker-*.sh
git add monitoring/
git commit -m "ci(docker): add docker-compose orchestration and monitoring setup"
echo "✓ Docker committed"
echo ""

# Step 8: CI/CD commits
echo "8. Adding CI/CD pipelines..."
git add .github/workflows/
git commit -m "ci(github-actions): add complete CI/CD pipeline (4 workflows)"
echo "✓ CI/CD committed"
echo ""

# Step 9: Infrastructure commits
echo "9. Adding Infrastructure as Code..."
git add infrastructure/
git add k8s/
git commit -m "infra: add Terraform (AWS) and Kubernetes manifests"
echo "✓ Infrastructure committed"
echo ""

# Step 10: Deployment commits
echo "10. Adding Deployment scripts..."
git add scripts/deploy.sh scripts/rollback.sh
git commit -m "devops: add zero-downtime deployment and rollback scripts"
echo "✓ Deployment committed"
echo ""

# Step 11: Documentation commits
echo "11. Adding Documentation..."
git add PHASE_*.md COMPLETE_DEPLOYMENT_GUIDE.md
git add DOCKER_SETUP.md MONITORING_GUIDE.md
git add README.md README_NEW.md FINAL_PROJECT_STATUS.md
git commit -m "docs: add comprehensive documentation (30+ files)"
echo "✓ Documentation committed"
echo ""

# Step 12: Create branches
echo "12. Creating branches..."
git branch develop
git branch feature/backend
git branch feature/frontend
git branch feature/docker
git branch feature/cicd
git branch feature/monitoring
git branch feature/terraform
echo "✓ Branches created (8 total)"
echo ""

# Step 13: Configure remote
echo "13. Configuring remote repository..."
echo "Please enter the remote repository URL:"
echo "(e.g., https://github.com/your-org/hotel-booking-system.git)"
read REPO_URL

if [ ! -z "$REPO_URL" ]; then
    git remote add origin "$REPO_URL"
    echo "✓ Remote repository configured"
    echo ""
    
    # Step 14: Push to remote
    echo "14. Pushing to remote repository..."
    git push -u origin main
    git push --all
    echo "✓ All branches pushed to remote"
else
    echo "⚠ Skipped remote configuration. Configure manually:"
    echo "  git remote add origin <URL>"
    echo "  git push -u origin main"
fi

echo ""
echo "=========================================="
echo "✅ Git setup complete!"
echo "=========================================="
echo ""
echo "Summary:"
echo "• Repository: Initialized"
echo "• Branches: 8 branches created"
echo "• Commits: 11 commits with full history"
echo "• Documentation: 30+ files"
echo ""
echo "Next steps:"
echo "1. Review commits: git log --oneline"
echo "2. Check branches: git branch -a"
echo "3. Configure GitHub branch protection rules"
echo "4. Setup GitHub Actions secrets"
echo ""
```

### Run the Setup Script
```bash
chmod +x git-setup.sh
./git-setup.sh
```

---

## Quick Reference: Command Summary

```bash
# Initialize
git init
git config user.name "Name"
git config user.email "email@example.com"

# Add changes
git add .
git add <file>
git status

# Commit
git commit -m "type(scope): message"
git commit -am "Update changes"

# Branches
git branch                    # List local branches
git branch -a                 # List all branches
git branch <name>             # Create branch
git checkout <name>           # Switch branch
git checkout -b <name>        # Create and switch
git branch -d <name>          # Delete branch

# Remote
git remote add origin <url>
git push -u origin main       # Push with tracking
git push origin <branch>
git pull origin <branch>

# History
git log                       # View commits
git log --oneline             # Condensed log
git log --graph --oneline --all
git diff                      # Show changes
git show <commit>             # Show commit details

# Undo
git reset --soft HEAD~1       # Undo commit (keep changes)
git reset --hard HEAD~1       # Undo commit (discard changes)
git revert <commit>           # Create revert commit
git checkout <file>           # Discard changes
```

---

## Commit Message Convention Reference

### Format
```
type(scope): subject

body (optional)

footer (optional)
```

### Types
```
feat:   New feature
fix:    Bug fix
docs:   Documentation
style:  Code style (no functional change)
refactor: Code refactoring
perf:   Performance improvement
test:   Test additions/changes
chore:  Build process, dependencies
ci:     CI/CD configuration
infra:  Infrastructure changes
devops: DevOps configuration
```

### Scopes (for this project)
```
backend    - Backend API changes
frontend   - Frontend changes
docker     - Docker configuration
github-actions - CI/CD changes
terraform  - Infrastructure as Code
kubernetes - Kubernetes manifests
deployment - Deployment scripts
monitoring - Monitoring setup
```

### Examples
```
feat(backend): add user authentication with JWT
fix(frontend): resolve navigation routing issue
docs: update deployment guide with new steps
test(backend): add tests for booking cancellation
chore(deps): upgrade express to 4.18.2
ci(github-actions): add security scanning
infra(terraform): create S3 bucket for backups
devops(deployment): implement zero-downtime updates
```

---

## Setting Up GitHub Branch Protection

After pushing to GitHub:

1. Go to repository Settings → Branches
2. Click "Add rule" for `main` branch
3. Configure:
   - Require pull request reviews (2 approvals)
   - Require status checks: build, test, lint, security
   - Require branches to be up to date
   - Include administrators
4. Repeat for `develop` branch (1 approval, less strict)

---

## Verification Checklist

After running all commands, verify:

```bash
# ✓ Check commit history
git log --oneline
# Should show 11 commits with proper messages

# ✓ Check branches
git branch -a
# Should show: main, develop, feature/* (8 total)

# ✓ Check remote
git remote -v
# Should show origin URL

# ✓ Check status
git status
# Should show "On branch main" and "nothing to commit"
```

---

## Troubleshooting

### Remote already exists
```bash
git remote remove origin
git remote add origin https://github.com/your-org/repo.git
```

### Can't push (authentication)
```bash
# Use personal access token
# Generate at: https://github.com/settings/tokens
git push origin main
# Enter username (your GitHub username)
# Enter password (paste personal access token)
```

### Branches not showing
```bash
git branch -a
git fetch origin --all
```

### Wrong commit message
```bash
git commit --amend -m "New message"
git push -f origin <branch>  # Use with caution!
```

---

**Total Commands: 46+**
**Setup Time: ~5 minutes**
**Result: Complete Git repository with full commit history**

---

**Last Updated:** 2026-06-08  
**Version:** 1.0.0
