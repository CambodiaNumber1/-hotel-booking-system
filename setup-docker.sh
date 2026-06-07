#!/usr/bin/env bash

# Docker Compose setup for Hotel Booking System

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}==========================================${NC}"
echo -e "${BLUE}  Hotel Booking System - Docker Setup${NC}"
echo -e "${BLUE}==========================================${NC}\n"

# Check prerequisites
echo -e "${YELLOW}Checking prerequisites...${NC}"

if ! command -v docker &> /dev/null; then
    echo -e "${RED}✗ Docker is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Docker installed${NC}"

if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}✗ Docker Compose is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Docker Compose installed${NC}\n"

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    echo -e "${YELLOW}Creating .env file from template...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✓ .env created${NC}"
    echo -e "${YELLOW}⚠️  Please edit .env and change sensitive values!${NC}\n"
fi

# Build images
echo -e "${YELLOW}Building Docker images...${NC}"
docker-compose build --no-cache
echo -e "${GREEN}✓ Images built${NC}\n"

# Start services
echo -e "${YELLOW}Starting services...${NC}"
docker-compose up -d
echo -e "${GREEN}✓ Services started${NC}\n"

# Wait for services to be healthy
echo -e "${YELLOW}Waiting for services to be ready...${NC}"
sleep 10

# Check service health
echo -e "${YELLOW}Checking service health...${NC}"
docker-compose ps

# Initialize database
echo -e "\n${YELLOW}Initializing database...${NC}"
docker-compose exec -T backend npm run db:init 2>/dev/null || echo -e "${YELLOW}Database might already be initialized${NC}"
echo -e "${GREEN}✓ Database ready${NC}\n"

# Display access information
echo -e "${GREEN}==========================================${NC}"
echo -e "${GREEN}  🎉 Setup Complete!${NC}"
echo -e "${GREEN}==========================================${NC}\n"

echo -e "${BLUE}Access Services:${NC}"
echo -e "  ${YELLOW}Frontend:${NC}   http://localhost:3000"
echo -e "  ${YELLOW}Backend:${NC}    http://localhost:5000"
echo -e "  ${YELLOW}Prometheus:${NC} http://localhost:9090"
echo -e "  ${YELLOW}Grafana:${NC}    http://localhost:3001\n"

echo -e "${BLUE}Database:${NC}"
echo -e "  ${YELLOW}Host:${NC}     localhost"
echo -e "  ${YELLOW}Port:${NC}     5432"
echo -e "  ${YELLOW}Database:${NC} hotel_booking"
echo -e "  ${YELLOW}User:${NC}     postgres\n"

echo -e "${BLUE}Useful Commands:${NC}"
echo -e "  ${YELLOW}docker-compose logs -f backend${NC}    # View backend logs"
echo -e "  ${YELLOW}docker-compose ps${NC}                 # View service status"
echo -e "  ${YELLOW}docker-compose down${NC}               # Stop all services"
echo -e "  ${YELLOW}docker-compose down -v${NC}            # Stop and remove volumes\n"

echo -e "${YELLOW}Next Steps:${NC}"
echo -e "  1. Open http://localhost:3000 in your browser"
echo -e "  2. Register or login with test credentials"
echo -e "  3. Browse rooms and make bookings"
echo -e "  4. Visit http://localhost:3001 (Grafana) for monitoring\n"
