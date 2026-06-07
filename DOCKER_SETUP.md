# Hotel Booking System - Docker Compose Setup Guide

## Quick Start

### 1. Prerequisites
- Docker Engine 20.10+
- Docker Compose 2.0+
- 4GB RAM minimum
- 2GB free disk space

### 2. Environment Setup

```bash
# Copy environment template
cp .env.example .env

# Edit with your settings (IMPORTANT!)
# - Change DB_PASSWORD
# - Change JWT_SECRET
# - Change GRAFANA_ADMIN_PASSWORD
nano .env
```

### 3. Build and Run

```bash
# Build images
docker-compose build

# Start all services
docker-compose up -d

# Initialize database (one-time setup)
docker-compose exec backend npm run db:init

# View logs
docker-compose logs -f backend
```

### 4. Access Services

| Service | URL | Credentials |
|---------|-----|-------------|
| **Frontend** | http://localhost:3000 | User register/login |
| **Backend API** | http://localhost:5000/api | See API docs |
| **Prometheus** | http://localhost:9090 | No auth |
| **Grafana** | http://localhost:3001 | admin / password (from .env) |
| **Database** | localhost:5432 | postgres / password (from .env) |

### 5. Common Commands

```bash
# View all services
docker-compose ps

# View logs
docker-compose logs -f backend

# Enter service shell
docker-compose exec backend sh

# Stop all services
docker-compose down

# Full cleanup (removes volumes)
docker-compose down -v

# Rebuild specific service
docker-compose build backend
docker-compose up -d backend
```

## Service Configuration

### Backend (Node.js)
- **Port**: 5000
- **Health Check**: GET /api/health
- **Environment**: See .env
- **Volumes**: Source code (dev mode)
- **Dependencies**: PostgreSQL

### Frontend (React + Nginx)
- **Port**: 3000
- **Health Check**: GET /health
- **Environment**: REACT_APP_API_URL
- **Features**: SPA routing, static file caching
- **Dependencies**: Backend (for API proxy)

### PostgreSQL Database
- **Port**: 5432
- **Default User**: postgres
- **Default DB**: hotel_booking
- **Volume**: Named volume `postgres_data`
- **Backup**: Copy postgres_data volume

### Prometheus
- **Port**: 9090
- **Scrape Interval**: 15s
- **Retention**: 30 days (configurable)
- **Config**: monitoring/prometheus.yml
- **Volume**: prometheus_data

### Grafana
- **Port**: 3001
- **Default Admin**: admin/admin
- **Data Source**: Prometheus (pre-configured)
- **Volume**: grafana_data
- **Provisioning**: Auto-configured

## Monitoring & Logging

### Prometheus Metrics
Access at: http://localhost:9090

**Available metrics**:
- Backend application metrics
- Container metrics
- Database metrics

Query examples:
```
# Request rate
rate(http_requests_total[5m])

# Error rate
rate(http_requests_total{status=~"5.."}[5m])

# Response time
http_request_duration_seconds
```

### Grafana Dashboards
Access at: http://localhost:3001

**Pre-configured dashboards**:
1. System Overview
2. Application Metrics
3. Database Performance
4. Request Statistics

**Create custom dashboards**:
1. Open Grafana
2. Click + → Dashboard
3. Add panels using Prometheus data source
4. Save dashboard

## Database Management

### Backup Database
```bash
docker-compose exec db pg_dump -U postgres hotel_booking > backup.sql
```

### Restore Database
```bash
docker-compose exec -T db psql -U postgres < backup.sql
```

### Connect with psql
```bash
docker-compose exec db psql -U postgres -d hotel_booking
```

## Troubleshooting

### Services won't start
```bash
# Check logs
docker-compose logs

# Verify network
docker network inspect hotel_network

# Remove orphaned containers
docker-compose down --remove-orphans
```

### Database connection error
```bash
# Verify DB is healthy
docker-compose ps db

# Check connection
docker-compose exec backend curl http://db:5432
```

### Port already in use
```bash
# Find process using port
lsof -i :5000

# Change port in docker-compose.yml
ports:
  - "5001:5000"
```

### Out of disk space
```bash
# Remove old volumes
docker volume prune

# Reduce Prometheus retention
# Edit docker-compose.yml: PROMETHEUS_RETENTION=7d
```

## Production Deployment

### Security Checklist
- [ ] Change all default passwords in .env
- [ ] Use strong JWT_SECRET (32+ chars)
- [ ] Enable HTTPS (reverse proxy with nginx)
- [ ] Set NODE_ENV=production
- [ ] Use environment-specific configs
- [ ] Implement database backups
- [ ] Setup monitoring alerts

### Performance Tips
- Scale backend: `docker-compose up -d --scale backend=3`
- Use external database (AWS RDS)
- Setup load balancer (nginx/HAProxy)
- Enable caching (Redis)
- Configure CDN for static assets

### Docker Compose Production
```yaml
# Use override file for production settings
docker-compose -f docker-compose.yml \
  -f docker-compose.prod.yml up -d
```

## Helper Script

A bash script is provided for common tasks:

```bash
chmod +x docker-helper.sh

./docker-helper.sh up          # Start all
./docker-helper.sh down        # Stop all
./docker-helper.sh logs backend # View logs
./docker-helper.sh init-db     # Initialize DB
./docker-helper.sh shell db    # Open DB shell
```

## Networking

All services are connected via a bridge network `hotel_network`:
- **Backend**: hostname `backend:5000`
- **Frontend**: hostname `frontend:3000`
- **Database**: hostname `db:5432`
- **Prometheus**: hostname `prometheus:9090`
- **Grafana**: hostname `grafana:3000` (internal)

## Persistent Volumes

```
postgres_data   → PostgreSQL data files
prometheus_data → Prometheus metrics
grafana_data    → Grafana dashboards & configs
```

Volumes are created in `/var/lib/docker/volumes/`

## Next Steps

1. ✅ Complete Docker Compose setup
2. ⬜ Phase 4: CI/CD Pipeline (GitHub Actions)
3. ⬜ Phase 5: Testing Configuration
4. ⬜ Phase 6: Infrastructure as Code (Terraform)
