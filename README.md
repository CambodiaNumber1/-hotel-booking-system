# Hotel Booking System - DevOps Project

Complete Hotel Booking System with Docker containerization, GitHub Actions CI/CD, monitoring, and infrastructure as code.

[![CI/CD Pipeline](https://github.com/KORN/Hotel-Booking-System/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/KORN/Hotel-Booking-System/actions/workflows/ci-cd.yml)
[![PR Checks](https://github.com/KORN/Hotel-Booking-System/actions/workflows/pr-check.yml/badge.svg)](https://github.com/KORN/Hotel-Booking-System/actions/workflows/pr-check.yml)
[![Docker Images](https://img.shields.io/badge/Docker-ghcr.io-blue)](https://github.com/KORN/Hotel-Booking-System/pkgs/container)

## 📋 Services

| Service | Port | Image | Purpose |
|---------|------|-------|---------|
| **Backend** | 5000 | Node.js 18 Alpine | REST API |
| **Frontend** | 3000 | Nginx Alpine | React SPA |
| **Database** | 5432 | PostgreSQL 15 | Data storage |
| **Prometheus** | 9090 | Prometheus Latest | Metrics collection |
| **Grafana** | 3001 | Grafana Latest | Dashboards & monitoring |

## 🚀 Quick Start

### 1. Clone and Setup

```bash
# Navigate to project
cd "Hotel Booking System DevOps Project"

# Create environment file
cp .env.example .env

# Edit .env with your settings
nano .env
```

### 2. Automated Setup (Linux/Mac)

```bash
chmod +x setup-docker.sh
./setup-docker.sh
```

### 3. Manual Setup

```bash
# Build images
docker-compose build

# Start all services
docker-compose up -d

# Initialize database
docker-compose exec backend npm run db:init

# Check status
docker-compose ps
```

### 4. Access Services

```
Frontend:   http://localhost:3000
Backend:    http://localhost:5000/api
Prometheus: http://localhost:9090
Grafana:    http://localhost:3001 (admin/admin)
Database:   localhost:5432 (postgres/postgres)
```

## 📁 Files Structure

```
.
├── docker-compose.yml          # Main orchestration file
├── docker-compose.dev.yml      # Development overrides
├── docker-compose.prod.yml     # Production overrides
├── .env.example                # Environment variables template
├── setup-docker.sh             # Automated setup script
├── docker-helper.sh            # Helper commands
├── DOCKER_SETUP.md             # Detailed setup guide
│
├── backend/
│   ├── Dockerfile              # Backend image definition
│   └── .dockerignore           # Files to exclude from build
│
├── frontend/
│   ├── Dockerfile              # Frontend image definition
│   ├── nginx.conf              # Nginx configuration
│   └── .dockerignore           # Files to exclude from build
│
└── monitoring/
    ├── prometheus.yml          # Prometheus configuration
    └── grafana/provisioning/   # Grafana data sources & dashboards
```

## 🐳 Docker Images

### Backend Dockerfile

**Multi-stage build:**
1. Builder stage: Install dependencies, copy source
2. Production stage: Slim image with only runtime dependencies
3. Non-root user for security
4. Health checks included

**Features:**
- Alpine-based (small image size)
- Production dependencies only
- Security: non-root user
- Health check: GET /api/health

### Frontend Dockerfile

**Multi-stage build:**
1. Builder stage: Node.js build React app
2. Production stage: Nginx server
3. Nginx config for SPA routing
4. Security headers configured

**Features:**
- React build optimization
- Nginx for static file serving
- SPA routing (all routes → index.html)
- Gzip compression enabled
- Security headers included

### Database (PostgreSQL)

- Alpine image (small, secure)
- Custom configuration
- Persistent volume
- Health checks

## 🔧 Configuration Files

### .env File

**Security & Database:**
```
DB_USER=postgres
DB_PASSWORD=your_secure_password
DB_NAME=hotel_booking
JWT_SECRET=your_secure_jwt_key
```

**Services:**
```
NODE_ENV=production
REACT_APP_API_URL=http://localhost:5000/api
CORS_ORIGIN=http://localhost:3000
```

**Monitoring:**
```
PROMETHEUS_RETENTION=30d
GRAFANA_ADMIN_PASSWORD=secure_password
```

### docker-compose.yml

**Key features:**
- Service dependencies
- Volume management (named volumes)
- Health checks for all services
- Network: `hotel_network` bridge
- Environment variable injection
- Port mapping

### Nginx Configuration

**frontend/nginx.conf:**
- SPA routing (all 404s → index.html)
- Gzip compression
- Security headers (X-Frame-Options, CSP, etc.)
- Cache control for static assets
- API proxy to backend (optional)

### Prometheus Configuration

**monitoring/prometheus.yml:**
- Scrapes backend metrics
- Scrapes node exporter
- 15s scrape interval
- 30-day retention

### Grafana

**Pre-configured:**
- Prometheus data source (http://prometheus:9090)
- Provisioning for dashboards
- Dashboard configuration

## 📊 Monitoring

### Prometheus

Access: http://localhost:9090

**Queries:**
```promql
# Request rate
rate(http_requests_total[5m])

# Error rate
rate(http_requests_total{status=~"5.."}[5m])

# Response time
histogram_quantile(0.95, http_request_duration_seconds)
```

### Grafana

Access: http://localhost:3001

**Login:** admin / (from .env)

**Dashboards:**
1. System Overview
2. Application Metrics
3. Request Statistics

## 🛠️ Common Commands

### Using docker-compose

```bash
# View service status
docker-compose ps

# View logs
docker-compose logs -f backend

# Enter service shell
docker-compose exec backend sh

# Stop services
docker-compose stop

# Start stopped services
docker-compose start

# Remove containers (keep volumes)
docker-compose down

# Remove everything (including volumes)
docker-compose down -v

# Rebuild specific service
docker-compose build backend
docker-compose up -d backend
```

### Using helper script

```bash
chmod +x docker-helper.sh

./docker-helper.sh build          # Build images
./docker-helper.sh up             # Start services
./docker-helper.sh down           # Stop services
./docker-helper.sh logs backend   # View logs
./docker-helper.sh ps             # Status
./docker-helper.sh init-db        # Initialize DB
./docker-helper.sh shell db       # DB shell
./docker-helper.sh clean          # Remove all
```

## 📦 Volumes

**Persistent volumes:**
```
postgres_data   → PostgreSQL data files
prometheus_data → Prometheus time series data
grafana_data    → Grafana dashboards & configs
```

**Backup:**
```bash
docker volume inspect postgres_data
# Check "Mountpoint" to find data on host
```

## 🌐 Networks

All services connected via `hotel_network` bridge:
- Service hostnames resolvable: `backend:5000`, `db:5432`
- Isolated from host, can be joined by other containers
- Each service has a stable internal IP

## 🔒 Security

**Implemented:**
- ✅ Non-root users in containers
- ✅ Environment variable secrets
- ✅ Health checks
- ✅ Nginx security headers
- ✅ Network isolation
- ✅ Read-only volumes where possible

**Production recommendations:**
- Use Docker secrets for sensitive data
- Implement reverse proxy (nginx/HAProxy)
- Enable TLS/HTTPS
- Use external database (RDS/Azure)
- Implement backup strategy
- Setup logging aggregation
- Use container registry (ECR/Docker Hub)

## 🐛 Troubleshooting

### Services won't start
```bash
# Check logs
docker-compose logs

# Verify network
docker network inspect hotel_network

# Remove orphaned containers
docker-compose down --remove-orphans
docker-compose up -d
```

### Database connection failed
```bash
# Check database service
docker-compose logs db

# Verify connection
docker-compose exec backend curl http://db:5432

# Reset database
docker volume rm postgres_data
docker-compose up -d db
docker-compose exec backend npm run db:init
```

### Port already in use
```bash
# Find process
lsof -i :5000

# Change port in docker-compose.yml
ports:
  - "5001:5000"  # Map 5001 (host) to 5000 (container)
```

### Out of memory
```bash
# Check resource usage
docker stats

# Limit container resources (docker-compose.yml)
deploy:
  resources:
    limits:
      cpus: '1'
      memory: 512M
```

## 🚀 Development vs Production

### Development Setup
```bash
# Start with volumes for live reloading
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d

# Features:
# - Hot reload for code changes
# - Debug logging
# - Permissive Grafana settings
```

### Production Setup
```bash
# Start with optimizations
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Features:
# - Replicas for backend
# - Resource limits
# - Always restart policy
# - Minimal logging
```

## 📈 Scaling

### Scale backend instances
```bash
docker-compose up -d --scale backend=3
```

### Add load balancer
```yaml
# Add to docker-compose.yml
nginx-lb:
  image: nginx:alpine
  ports:
    - "80:80"
  volumes:
    - ./nginx-lb.conf:/etc/nginx/nginx.conf:ro
  depends_on:
    - backend
```

## 🔄 Updates

### Update image
```bash
# Pull latest base images
docker-compose build --no-cache

# Restart services
docker-compose up -d
```

### Update application code
```bash
# Rebuild with new code
docker-compose build backend
docker-compose up -d backend
```

## 📚 Documentation

- [DOCKER_SETUP.md](./DOCKER_SETUP.md) - Detailed setup guide
- [docker-compose.yml](./docker-compose.yml) - Service definitions
- [backend/Dockerfile](./backend/Dockerfile) - Backend image
- [frontend/Dockerfile](./frontend/Dockerfile) - Frontend image
- [monitoring/prometheus.yml](./monitoring/prometheus.yml) - Metrics config

## ✅ Checklist

- [ ] Docker & Docker Compose installed
- [ ] .env file created with secure values
- [ ] Images built successfully
- [ ] All services running (docker-compose ps)
- [ ] Frontend accessible at http://localhost:3000
- [ ] Backend API accessible at http://localhost:5000/api/health
- [ ] Database initialized (npm run db:init)
- [ ] Prometheus collecting metrics
- [ ] Grafana accessible at http://localhost:3001

## 🎯 CI/CD Pipeline

### GitHub Actions Workflows

Complete automated CI/CD pipeline with GitHub Actions:

#### 1. CI/CD Pipeline (ci-cd.yml)
**Triggers:** Push to main/develop, Pull requests
- ✅ **Test**: Unit tests, coverage reports
- ✅ **Build**: Docker image build & push to ghcr.io
- ✅ **Security**: Trivy vulnerability scanning
- ✅ **Deploy-Dev**: Auto-deploy to dev (develop branch)
- ✅ **Deploy-Prod**: Auto-deploy to prod (main branch)
- ✅ **Summary**: Pipeline overview

#### 2. PR Checks (pr-check.yml)
**Triggers:** Pull requests
- ✅ **Lint**: Code linting
- ✅ **Format**: Code formatting checks
- ✅ **Test**: Unit tests with coverage
- ✅ **Build-Test**: Build verification
- ✅ **Docker-Build**: Docker build test
- ✅ **Security**: Trivy scanning
- ✅ **Dependencies**: Dependency audit
- ✅ **Quality**: Code quality (SonarCloud)
- ✅ **Comment**: Auto-comment results on PR

#### 3. Deploy (deploy.yml)
**Triggers:** CI/CD workflow success
- ✅ **Deploy-Dev**: Deploys to dev environment
- ✅ **Deploy-Prod**: Deploys to production
- ✅ **Notifications**: Slack/email alerts
- ✅ **Release**: Creates GitHub release

#### 4. Schedule (schedule.yml)
**Triggers:** Daily/weekly schedules
- ✅ **Nightly-Security**: Daily security scan
- ✅ **Dependency-Check**: Weekly dependency updates
- ✅ **Benchmark**: Performance benchmarking
- ✅ **Reports**: Report generation

### Setting Up GitHub Actions

#### 1. Configure Secrets
```bash
chmod +x setup-github-secrets.sh
./setup-github-secrets.sh
```

**Required Secrets:**
- Development: `DEV_DB_PASSWORD`, `DEV_JWT_SECRET`, `DEV_GRAFANA_PASSWORD`
- Production: `PROD_DB_PASSWORD`, `PROD_JWT_SECRET`, `PROD_GRAFANA_PASSWORD`
- AWS (optional): `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `PROD_AWS_*`
- Integration: `CODECOV_TOKEN`, `SONAR_TOKEN`, `SLACK_WEBHOOK`

**Set secrets in GitHub:**
1. Go to: **Settings** → **Secrets and variables** → **Actions**
2. Click **New repository secret**
3. Add each secret from list above

#### 2. Branch Strategy

**develop**
- Development branch
- Auto-deploys to dev environment
- All PR checks enabled
- Fast-paced development

**main**
- Production release branch
- Auto-deploys to production
- All PR checks enabled
- Tagged releases

**Feature Branches**
```bash
git checkout -b feature/feature-name develop
# ... make changes ...
git push origin feature/feature-name
# Create PR to develop
```

#### 3. Workflow Triggers

**Push to develop**
```
develop branch push
  → Run tests ✓
  → Build Docker images ✓
  → Deploy to dev ✓
```

**Push to main**
```
main branch push
  → Run tests ✓
  → Build Docker images ✓
  → Deploy to production ✓
  → Create release ✓
```

**Pull Request**
```
PR to main/develop
  → Lint code ✓
  → Run tests ✓
  → Build verification ✓
  → Security scan ✓
  → Auto-comment results ✓
```

### Docker Image Registry

Images pushed to **GitHub Container Registry (ghcr.io)**:

```
ghcr.io/YOUR_USERNAME/Hotel-Booking-System/backend:develop
ghcr.io/YOUR_USERNAME/Hotel-Booking-System/frontend:develop
ghcr.io/YOUR_USERNAME/Hotel-Booking-System/backend:main
ghcr.io/YOUR_USERNAME/Hotel-Booking-System/frontend:main
```

**Pull locally:**
```bash
# Authenticate
echo $CR_PAT | docker login ghcr.io -u USERNAME --password-stdin

# Pull image
docker pull ghcr.io/YOUR_USERNAME/Hotel-Booking-System/backend:develop

# Run
docker run -p 5000:5000 ghcr.io/YOUR_USERNAME/Hotel-Booking-System/backend:develop
```

### Monitoring Workflows

**View pipeline status:**
1. Go to: **Actions** tab in GitHub
2. Select workflow run
3. View job logs and status

**Badge URLs:**
```markdown
[![CI/CD](https://github.com/YOUR_USERNAME/Hotel-Booking-System/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/YOUR_USERNAME/Hotel-Booking-System/actions)
[![PR Checks](https://github.com/YOUR_USERNAME/Hotel-Booking-System/actions/workflows/pr-check.yml/badge.svg)](https://github.com/YOUR_USERNAME/Hotel-Booking-System/actions)
```

### Documentation

- [.github/workflows/README.md](./.github/workflows/README.md) - Detailed workflow guide
- [ci-cd.yml](./.github/workflows/ci-cd.yml) - Main CI/CD workflow
- [pr-check.yml](./.github/workflows/pr-check.yml) - PR validation workflow
- [deploy.yml](./.github/workflows/deploy.yml) - Deployment workflow
- [schedule.yml](./.github/workflows/schedule.yml) - Scheduled jobs

## ✅ Checklist

- [ ] Docker & Docker Compose installed
- [ ] .env file created with secure values
- [ ] GitHub repository created
- [ ] GitHub Secrets configured
- [ ] Workflows visible in Actions tab
- [ ] Push to develop triggers CI/CD
- [ ] PR to main triggers checks
- [ ] Docker images pushed to ghcr.io
- [ ] Deployment scripts configured
- [ ] Notifications working

## 🧪 Complete Testing Suite

Comprehensive test suite with 50+ unit tests covering all endpoints:

### Test Coverage

**Authentication Tests (15+ tests)**
- ✅ Register with valid/invalid data
- ✅ Login with correct/wrong credentials
- ✅ Protected routes & role-based access
- ✅ Token validation

**Room Management Tests (18+ tests)**
- ✅ CRUD operations (admin-only)
- ✅ Filtering & sorting
- ✅ Data validation
- ✅ Duplicate prevention

**Booking Management Tests (25+ tests)**
- ✅ Create bookings with validation
- ✅ Date conflict detection
- ✅ Price auto-calculation
- ✅ Capacity validation
- ✅ Booking cancellation

### Running Tests

```bash
# Install test dependencies
cd backend
npm install --save-dev jest supertest jest-junit

# Run all tests
npm test

# Run specific test suite
npm test -- tests/auth.test.js
npm test -- tests/rooms.test.js
npm test -- tests/bookings.test.js

# Generate coverage report
npm test -- --coverage

# Watch mode
npm test -- --watch

# Verbose output
npm test -- --verbose
```

### Test Files

| File | Tests | Coverage |
|------|-------|----------|
| `backend/tests/auth.test.js` | 15+ | Authentication & Authorization |
| `backend/tests/rooms.test.js` | 18+ | Room CRUD & Validation |
| `backend/tests/bookings.test.js` | 25+ | Booking & Conflict Detection |
| `backend/tests/setup.js` | - | Test Database Setup |

### Expected Results

```
Test Suites: 3 passed, 3 total
Tests:       50 passed, 50 total
Coverage:    60%+ (Statements, Branches, Functions, Lines)
Time:        ~13 seconds
```

### Configuration

**jest.config.js**
- Test environment: Node.js
- Test database: PostgreSQL (auto-created)
- Coverage thresholds: 60%+
- Reporters: Default + JUnit XML

**Tests integrate with CI/CD:**
- ✅ Run on every push
- ✅ Block PRs if tests fail
- ✅ Coverage reports to Codecov
- ✅ JUnit XML for CI/CD systems

### Documentation

- [TESTING_GUIDE.md](./TESTING_GUIDE.md) - Complete testing guide
- [TEST_QUICK_REFERENCE.md](./TEST_QUICK_REFERENCE.md) - Quick reference
- [setup-tests.sh](./setup-tests.sh) - Automated setup script

## 🎯 Project Status

1. ✅ Phase 1: Backend implementation COMPLETE
2. ✅ Phase 2: Frontend implementation COMPLETE
3. ✅ Phase 3: Docker & Docker Compose COMPLETE
4. ✅ Phase 4: GitHub Actions CI/CD COMPLETE
5. ✅ Phase 5: Complete Testing Suite COMPLETE
6. ⬜ Phase 6: Infrastructure as Code (Terraform)
