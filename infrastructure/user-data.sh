#!/bin/bash

# Hotel Booking System - EC2 User Data Script
# This script runs on EC2 instance startup to install and configure Docker

set -e

# Logging
exec > >(tee /var/log/user-data.log)
exec 2>&1

echo "=== Hotel Booking System - EC2 Bootstrap ===" 
echo "Timestamp: $(date)"
echo "AWS Region: $(curl -s http://169.254.169.254/latest/meta-data/placement/region)"

# ============= SYSTEM UPDATES =============

echo "[1/7] Updating system packages..."
apt-get update
apt-get upgrade -y
apt-get install -y \
    curl \
    wget \
    git \
    ca-certificates \
    gnupg \
    lsb-release \
    software-properties-common \
    apt-transport-https

# ============= DOCKER INSTALLATION =============

echo "[2/7] Installing Docker..."

# Add Docker GPG key
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Add Docker repository
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

# Update and install Docker
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Start Docker
systemctl start docker
systemctl enable docker

# Add ubuntu user to docker group
usermod -aG docker ubuntu

echo "Docker version: $(docker --version)"

# ============= DOCKER COMPOSE INSTALLATION =============

echo "[3/7] Installing Docker Compose..."

# Install Docker Compose (standalone)
DOCKER_COMPOSE_VERSION=$(curl -s https://api.github.com/repos/docker/compose/releases/latest | grep 'tag_name' | cut -d'"' -f4)
curl -L "https://github.com/docker/compose/releases/download/${DOCKER_COMPOSE_VERSION}/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

echo "Docker Compose version: $(docker-compose --version)"

# ============= GIT CLONE APPLICATION =============

echo "[4/7] Cloning application repository..."

# Create application directory
mkdir -p /opt/hotel-booking-system
cd /opt/hotel-booking-system

# Clone repository (if applicable)
# git clone https://github.com/your-org/hotel-booking-system.git .
# For now, create placeholder structure
mkdir -p backend frontend monitoring .github/workflows

# ============= ENVIRONMENT SETUP =============

echo "[5/7] Setting up environment..."

# Create .env file with defaults
cat > /opt/hotel-booking-system/.env << 'EOF'
# Hotel Booking System Environment
NODE_ENV=production
PORT=5000
BACKEND_PORT=5000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hotel_booking
DB_USER=postgres
DB_PASSWORD=SecurePassword123!

# JWT
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRE=24h

# Frontend
REACT_APP_API_URL=http://localhost:5000/api

# Monitoring
PROMETHEUS_PORT=9090
GRAFANA_PORT=3001
GRAFANA_ADMIN_PASSWORD=admin

# Application
LOG_LEVEL=info
CORS_ORIGIN=*
EOF

# Fix permissions
chmod 600 /opt/hotel-booking-system/.env
chown -R ubuntu:ubuntu /opt/hotel-booking-system

echo "Environment file created"

# ============= DOCKER COMPOSE UP =============

echo "[6/7] Starting Docker containers..."

cd /opt/hotel-booking-system

# Create docker-compose.yml if it doesn't exist (placeholder)
if [ ! -f docker-compose.yml ]; then
    echo "Note: docker-compose.yml not found. Please ensure it's in the application directory."
fi

# Pull latest images and start services
# This will run in the background
nohup bash -c 'docker-compose up -d' > /var/log/docker-compose.log 2>&1 &

# Wait for Docker Compose to start
sleep 10

# Check if containers are running
docker-compose ps >> /var/log/docker-compose.log 2>&1 || true

echo "Docker containers starting (check /var/log/docker-compose.log)"

# ============= MONITORING SETUP =============

echo "[7/7] Setting up monitoring and health checks..."

# Create health check script
cat > /opt/hotel-booking-system/health-check.sh << 'HEALTHEOF'
#!/bin/bash
set -e

# Check if backend is responding
BACKEND_HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5000/api/health || echo "000")

# Check if frontend is up
FRONTEND_HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 || echo "000")

# Check if Prometheus is up
PROMETHEUS_HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:9090 || echo "000")

# Log results
echo "Backend: $BACKEND_HEALTH"
echo "Frontend: $FRONTEND_HEALTH"
echo "Prometheus: $PROMETHEUS_HEALTH"

if [ "$BACKEND_HEALTH" != "200" ]; then
    echo "WARNING: Backend health check failed"
fi

if [ "$FRONTEND_HEALTH" != "200" ]; then
    echo "WARNING: Frontend health check failed"
fi

HEALTHEOF

chmod +x /opt/hotel-booking-system/health-check.sh

# Create systemd service for auto-restart
cat > /etc/systemd/system/hotel-booking.service << 'SERVICEEOF'
[Unit]
Description=Hotel Booking System Docker Compose
After=docker.service
Requires=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/opt/hotel-booking-system
ExecStart=/usr/local/bin/docker-compose up -d
ExecStop=/usr/local/bin/docker-compose down
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
SERVICEEOF

# Enable service
systemctl daemon-reload
systemctl enable hotel-booking.service

echo "Systemd service created and enabled"

# ============= COMPLETION =============

echo "=== Bootstrap Complete ===" 
echo "Timestamp: $(date)"
echo ""
echo "Next steps:"
echo "1. SSH into the instance"
echo "2. Check logs: tail -f /var/log/user-data.log"
echo "3. Check Docker: docker ps"
echo "4. Access application: http://<instance-ip>"
echo "5. Access Grafana: http://<instance-ip>:3001"
echo ""
echo "Configuration location: /opt/hotel-booking-system"
echo "Environment file: /opt/hotel-booking-system/.env"
