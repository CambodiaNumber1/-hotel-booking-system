# Hotel Booking System - Complete DevOps Project

[![Build Status](https://img.shields.io/github/actions/workflow/status/your-org/hotel-booking-system/ci-cd.yml?branch=main&style=flat-square&logo=github)](https://github.com/your-org/hotel-booking-system/actions)
[![Test Coverage](https://img.shields.io/badge/coverage-60%25-brightgreen?style=flat-square)](./coverage)
[![Node.js Version](https://img.shields.io/badge/node.js-18%20LTS-green?style=flat-square&logo=node.js)](https://nodejs.org)
[![React Version](https://img.shields.io/badge/react-18.0-blue?style=flat-square&logo=react)](https://reactjs.org)
[![Docker](https://img.shields.io/badge/docker-enabled-blue?style=flat-square&logo=docker)](https://www.docker.com)
[![Kubernetes](https://img.shields.io/badge/kubernetes-ready-blue?style=flat-square&logo=kubernetes)](https://kubernetes.io)
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)

---

## 📋 Overview

**Hotel Booking System** is a complete, production-ready full-stack application demonstrating enterprise DevOps practices across 8 phases. Build from backend API to zero-downtime deployment strategies.

**Quick Stats:**
- ✅ 120+ production-ready files
- ✅ 15,000+ lines of code
- ✅ 8 complete phases
- ✅ 60%+ test coverage (50+ tests)
- ✅ Enterprise-grade monitoring
- ✅ Zero-downtime deployment

---

## 🚀 Quick Start (2 Minutes)

### Docker Compose
```bash
# Clone & start
git clone https://github.com/your-org/hotel-booking-system.git
cd hotel-booking-system
docker-compose up -d

# Access services
# Frontend:   http://localhost:3000
# Backend:    http://localhost:5000
# Prometheus: http://localhost:9090
# Grafana:    http://localhost:3001
```

### Kubernetes
```bash
# Create cluster & deploy
eksctl create cluster --name hotel-booking
kubectl apply -f k8s/
kubectl get svc -n hotel-booking
```

---

## 📚 Complete Documentation

| Phase | Component | Files | Status |
|-------|-----------|-------|--------|
| **1** | Backend API | 15+ | ✅ 20+ endpoints |
| **2** | Frontend SPA | 12+ | ✅ React 18, 6 pages |
| **3** | Docker | 10+ | ✅ 5 services |
| **4** | CI/CD | 4 | ✅ GitHub Actions |
| **5** | Testing | 50+ | ✅ 60% coverage |
| **6** | Monitoring | 6 | ✅ Prometheus/Grafana |
| **7** | Infrastructure | 6 | ✅ Terraform/AWS |
| **8** | Deployment | 13 | ✅ K8s + Docker Compose |

### Phase Guides
- [Phase 1 Summary](./PHASE_1_SUMMARY.md) - Backend API (Express + PostgreSQL)
- [Phase 2 Summary](./PHASE_2_SUMMARY.md) - Frontend (React 18)
- [Phase 3 Summary](./PHASE_3_SUMMARY.md) - Docker (Containerization)
- [Phase 4 Summary](./PHASE_4_SUMMARY.md) - CI/CD (GitHub Actions)
- [Phase 5 Summary](./PHASE_5_SUMMARY.md) - Testing (Jest, 50+ tests)
- [Phase 6 Summary](./PHASE_6_SUMMARY.md) - Monitoring (Prometheus/Grafana)
- [Phase 7 Summary](./PHASE_7_SUMMARY.md) - Infrastructure (Terraform/AWS)
- [Phase 8 Summary](./PHASE_8_SUMMARY.md) - Deployment (Zero-downtime)

### Configuration & Workflow
- [Git Workflow Guide](./GIT_WORKFLOW_GUIDE.md) - Branch strategy, PR template
- [Deployment Guide](./COMPLETE_DEPLOYMENT_GUIDE.md) - Full deployment instructions
- [Docker Setup](./DOCKER_SETUP.md) - Docker & Compose configuration
- [Monitoring Guide](./MONITORING_GUIDE.md) - Prometheus/Grafana setup

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (React 18)                │
│           • Login • Rooms • Bookings • Admin         │
└─────────────────────┬───────────────────────────────┘
                      │ HTTPS
                      ▼
┌─────────────────────────────────────────────────────┐
│              Load Balancer (NLB)                     │
│                   Ports 80/443                      │
└─────────────────────┬───────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────┐
│        Backend API (Node.js/Express)                │
│  • 20+ REST endpoints                               │
│  • JWT authentication                               │
│  • Health checks                                    │
│  • Prometheus metrics                               │
└────────────┬───────────┬───────────┬────────────────┘
             │           │           │
             ▼           ▼           ▼
        ┌─────────┐ ┌──────────┐ ┌──────────┐
        │PostgreSQL│ │Prometheus│ │CloudWatch│
        │Database  │ │ (Metrics)│ │(Logs)    │
        └─────────┘ └──────────┘ └──────────┘
                         │
                         ▼
                  ┌──────────────┐
                  │  Grafana     │
                  │  Dashboards  │
                  └──────────────┘
```

---

## ✨ Key Features

### Backend
- 20+ RESTful endpoints (auth, rooms, bookings, admin)
- JWT authentication (24-hour expiration)
- PostgreSQL with connection pooling (5-20 connections)
- Error handling & validation
- Health check endpoints
- Prometheus metrics integration

### Frontend
- React 18 with React Router v6
- 6 responsive pages (Login, Register, Rooms, BookRoom, MyBookings, AdminDashboard)
- Context API state management
- Modern CSS3 styling
- Mobile-responsive design

### DevOps
- Docker containerization (5 services)
- Docker Compose orchestration
- Kubernetes manifests (rolling updates)
- GitHub Actions CI/CD (4 workflows)
- Terraform infrastructure (20+ AWS resources)

### Monitoring
- Prometheus metrics (15+ custom metrics)
- Grafana dashboards (10+ panels)
- CloudWatch logs & alarms
- Real-time alerting

### Security
- JWT authentication
- Input validation
- Error handling
- RBAC (Kubernetes)
- Network policies
- Secrets management

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, React Router v6, Context API, CSS3 |
| **Backend** | Node.js 18 LTS, Express.js 4.18, PostgreSQL 15 |
| **DevOps** | Docker, Docker Compose, Kubernetes |
| **Infrastructure** | Terraform, AWS (EC2, VPC, S3, IAM, RDS) |
| **CI/CD** | GitHub Actions, Docker buildx |
| **Testing** | Jest, Supertest, 50+ tests |
| **Monitoring** | Prometheus, Grafana, CloudWatch |

---

## 📁 Project Structure

```
hotel-booking-system/
├── backend/              # Express API (15+ files)
│   ├── src/
│   │   ├── api/          # Endpoints (auth, rooms, bookings)
│   │   ├── models/       # Database models
│   │   ├── middleware/   # Auth, validation, errors
│   │   └── config/       # Configuration
│   ├── tests/            # Jest tests (50+ tests)
│   └── Dockerfile
│
├── frontend/             # React SPA (12+ files)
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components (6 pages)
│   │   ├── context/      # Context providers
│   │   └── App.js
│   ├── public/           # Static assets
│   └── Dockerfile
│
├── k8s/                  # Kubernetes manifests (6 files)
│   ├── namespace.yml
│   ├── configmap.yml     # 60+ config keys
│   ├── secret.yml        # 12+ secrets
│   ├── deployment.yml    # Rolling update strategy
│   ├── service.yml       # Load balancer services
│   └── rbac.yml          # RBAC + HPA + PDB
│
├── scripts/              # Deployment scripts (2 files)
│   ├── deploy.sh         # Zero-downtime deployment (300+ lines)
│   └── rollback.sh       # Automatic rollback (250+ lines)
│
├── infrastructure/       # Terraform (6 files)
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   └── terraform.tfvars
│
├── .github/
│   ├── workflows/        # CI/CD pipelines (4 workflows)
│   ├── pull_request_template.md
│   └── CODEOWNERS
│
├── docker-compose.yml    # Main orchestration
├── docker-compose.prod.yml
├── .gitignore
├── .env.example
└── README.md

Documentation (30+ files):
├── PHASE_*.md            # Phase summaries (8 files)
├── COMPLETE_DEPLOYMENT_GUIDE.md
├── DOCKER_SETUP.md
├── MONITORING_GUIDE.md
├── GIT_WORKFLOW_GUIDE.md
└── More...
```

---

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 18 LTS
- Docker & Docker Compose
- PostgreSQL 15 (or use Docker)
- Git
- kubectl (for Kubernetes)

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
npm run migrate
npm start
npm test
```

### 2. Frontend Setup
```bash
cd frontend
npm install
echo "REACT_APP_API_URL=http://localhost:5000" > .env
npm start
```

### 3. Docker Setup
```bash
docker-compose build
docker-compose up -d
docker-compose exec backend npm run migrate
```

### 4. Kubernetes Setup
```bash
eksctl create cluster --name hotel-booking
kubectl apply -f k8s/
kubectl get all -n hotel-booking
```

---

## 🧪 Testing

```bash
# Run all tests
npm test

# With coverage
npm test -- --coverage

# Watch mode
npm test -- --watch

# Specific file
npm test -- --testPathPattern=auth
```

**Coverage Target:** 60%+  
**Test Count:** 50+

---

## 📊 Monitoring

### Prometheus
Access: `http://localhost:9090`

**Metrics (15+):**
- Request rates & response times
- Error rates (4xx, 5xx)
- Active connections
- Database queries
- System metrics (CPU, memory)

### Grafana
Access: `http://localhost:3001` (admin/admin)

**Dashboards (10+):**
- System overview
- Application performance
- Business metrics
- Custom dashboards

---

## 🚢 Deployment

### Kubernetes (Production)
```bash
# Create cluster
eksctl create cluster --name hotel-booking --region ap-southeast-1

# Deploy
kubectl apply -f k8s/

# Monitor
kubectl rollout status deployment/hotel-booking-backend -n hotel-booking -w

# Update (rolling update, zero-downtime)
kubectl set image deployment/hotel-booking-backend \
  backend=ghcr.io/org/backend:v1.1.0 -n hotel-booking

# Rollback
kubectl rollout undo deployment/hotel-booking-backend -n hotel-booking
```

### Docker Compose
```bash
# Deploy with zero-downtime
chmod +x scripts/deploy.sh
./scripts/deploy.sh

# Rollback if needed
./scripts/rollback.sh --list
./scripts/rollback.sh
```

### CI/CD (Automatic)
```bash
# Push to main branch triggers:
✅ Tests (50+ tests, 60% coverage)
✅ Security scan
✅ ESLint validation
✅ Docker build & push
✅ Auto-deploy to production
```

---

## 🔀 Git Workflow

### Branch Strategy
```
main       (production, protected)
develop    (integration, protected)
feature/*  (feature development)
bugfix/*   (bug fixes)
hotfix/*   (production hotfixes)
```

### Commit Convention
```
type(scope): subject

feat(auth):     Add JWT refresh
fix(api):       Resolve DB timeout
docs(readme):   Update guide
test(booking):  Add tests
chore(deps):    Upgrade express
```

### Workflow
```bash
# 1. Create feature branch
git checkout -b feature/description

# 2. Make changes & commit
git add .
git commit -m "feat(scope): description"

# 3. Push to remote
git push origin feature/description

# 4. Create PR (fill template)
# → GitHub Actions validates
# → Reviewers approve
# → Merge when ready

# 5. Cleanup
git branch -d feature/description
```

### PR Requirements
- ✅ 2 approvals (main) / 1 approval (develop)
- ✅ All status checks passing
- ✅ 60%+ test coverage
- ✅ No ESLint errors
- ✅ Security scan passed
- ✅ Branches up to date

### Branch Protection Rules
See [GIT_WORKFLOW_GUIDE.md](./GIT_WORKFLOW_GUIDE.md) for complete setup instructions.

---

## 📞 Support & Resources

### Documentation
- **Setup Guide:** See [DOCKER_SETUP.md](./DOCKER_SETUP.md)
- **API Docs:** See backend/README.md
- **Deployment:** See [COMPLETE_DEPLOYMENT_GUIDE.md](./COMPLETE_DEPLOYMENT_GUIDE.md)
- **Monitoring:** See [MONITORING_GUIDE.md](./MONITORING_GUIDE.md)
- **Git Workflow:** See [GIT_WORKFLOW_GUIDE.md](./GIT_WORKFLOW_GUIDE.md)

### Troubleshooting
```bash
# Database issues
docker-compose restart postgres
docker-compose logs postgres

# Port conflicts
lsof -i :5000  # Find process
kill -9 <PID>

# Test failures
npm test -- --verbose

# Docker issues
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

---

## 🎉 Project Status

```
✅ Phase 1: Backend API (20+ endpoints)
✅ Phase 2: Frontend SPA (6 pages)
✅ Phase 3: Docker (5 services)
✅ Phase 4: CI/CD (4 workflows)
✅ Phase 5: Testing (50+ tests, 60% coverage)
✅ Phase 6: Monitoring (Prometheus + Grafana)
✅ Phase 7: Infrastructure (Terraform + AWS)
✅ Phase 8: Deployment (K8s + Docker Compose)

TOTAL: 100% COMPLETE ✅
120+ Files | 15,000+ Lines | Enterprise-Grade
```

---

## 📄 License

MIT License - see [LICENSE](LICENSE) file

---

## 🚀 Ready for Production

Hotel Booking System is production-ready with:
- ✅ Complete testing (60%+ coverage)
- ✅ Automated CI/CD pipeline
- ✅ Enterprise monitoring
- ✅ Zero-downtime deployment
- ✅ Infrastructure as Code
- ✅ Security hardening
- ✅ Comprehensive documentation

**Last Updated:** 2026-06-08  
**Version:** 1.0.0  
**Status:** Production Ready ✅

---

For issues, questions, or contributions, please open a GitHub issue or pull request.

**[⬆ Back to Top](#hotel-booking-system---complete-devops-project)**
