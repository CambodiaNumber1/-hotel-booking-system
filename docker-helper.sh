#!/bin/bash

# Hotel Booking System Docker Compose Helper Script

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🏨 Hotel Booking System - Docker Helper${NC}\n"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed${NC}"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose is not installed${NC}"
    exit 1
fi

# Commands
case "${1:-help}" in
    build)
        echo -e "${YELLOW}📦 Building Docker images...${NC}"
        docker-compose build
        echo -e "${GREEN}✅ Build completed${NC}"
        ;;

    up)
        echo -e "${YELLOW}🚀 Starting all services...${NC}"
        docker-compose up -d
        echo -e "${GREEN}✅ Services started${NC}"
        echo -e "\n${GREEN}Services:${NC}"
        echo -e "  Backend:    http://localhost:5000"
        echo -e "  Frontend:   http://localhost:3000"
        echo -e "  Prometheus: http://localhost:9090"
        echo -e "  Grafana:    http://localhost:3001"
        echo -e "  Database:   localhost:5432\n"
        ;;

    down)
        echo -e "${YELLOW}🛑 Stopping all services...${NC}"
        docker-compose down
        echo -e "${GREEN}✅ Services stopped${NC}"
        ;;

    logs)
        service="${2:-backend}"
        echo -e "${YELLOW}📋 Showing logs for ${service}...${NC}"
        docker-compose logs -f "$service"
        ;;

    ps)
        echo -e "${YELLOW}📊 Services status:${NC}\n"
        docker-compose ps
        ;;

    restart)
        service="${2:-}"
        if [ -z "$service" ]; then
            echo -e "${YELLOW}🔄 Restarting all services...${NC}"
            docker-compose restart
        else
            echo -e "${YELLOW}🔄 Restarting ${service}...${NC}"
            docker-compose restart "$service"
        fi
        echo -e "${GREEN}✅ Restarted${NC}"
        ;;

    stop)
        service="${2:-}"
        if [ -z "$service" ]; then
            echo -e "${YELLOW}⏸️  Stopping all services...${NC}"
            docker-compose stop
        else
            echo -e "${YELLOW}⏸️  Stopping ${service}...${NC}"
            docker-compose stop "$service"
        fi
        echo -e "${GREEN}✅ Stopped${NC}"
        ;;

    init-db)
        echo -e "${YELLOW}📝 Initializing database...${NC}"
        docker-compose exec -T backend npm run db:init
        echo -e "${GREEN}✅ Database initialized${NC}"
        ;;

    shell)
        service="${2:-backend}"
        echo -e "${YELLOW}🖥️  Opening shell in ${service}...${NC}"
        docker-compose exec "$service" sh
        ;;

    clean)
        echo -e "${RED}🗑️  Cleaning up volumes and containers...${NC}"
        docker-compose down -v
        echo -e "${GREEN}✅ Cleaned${NC}"
        ;;

    *)
        cat << EOF
${GREEN}Hotel Booking System - Docker Helper${NC}

Usage: ${YELLOW}./docker-helper.sh [COMMAND] [SERVICE]${NC}

Commands:
  ${YELLOW}build${NC}         - Build Docker images
  ${YELLOW}up${NC}            - Start all services
  ${YELLOW}down${NC}          - Stop all services
  ${YELLOW}logs${NC}          - Show logs (service: backend, frontend, db, prometheus, grafana)
  ${YELLOW}ps${NC}            - Show services status
  ${YELLOW}restart${NC}       - Restart services (optionally specify service)
  ${YELLOW}stop${NC}          - Stop services (optionally specify service)
  ${YELLOW}init-db${NC}       - Initialize database
  ${YELLOW}shell${NC}         - Open shell in a service
  ${YELLOW}clean${NC}         - Remove all volumes and containers
  ${YELLOW}help${NC}          - Show this help message

Examples:
  ${YELLOW}./docker-helper.sh up${NC}
  ${YELLOW}./docker-helper.sh logs backend${NC}
  ${YELLOW}./docker-helper.sh restart frontend${NC}
  ${YELLOW}./docker-helper.sh shell db${NC}

EOF
        ;;
esac
