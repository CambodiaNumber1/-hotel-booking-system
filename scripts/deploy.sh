#!/bin/bash

# Hotel Booking System - Rolling Update Deployment Script
# Zero-downtime deployment using Docker Compose
# Requires: Docker, Docker Compose, curl, jq

set -e

# Configuration
COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
HEALTH_CHECK_URL="${HEALTH_CHECK_URL:-http://localhost:5000/api/health}"
HEALTH_CHECK_TIMEOUT=300  # 5 minutes
HEALTH_CHECK_INTERVAL=5   # 5 seconds
MAX_RETRIES=60            # 60 * 5 = 300 seconds
ROLLBACK_ON_FAILURE=true
NOTIFICATION_WEBHOOK="${NOTIFICATION_WEBHOOK:-}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

# Send notification webhook
send_notification() {
    local status=$1
    local message=$2
    
    if [ -z "$NOTIFICATION_WEBHOOK" ]; then
        return
    fi
    
    curl -X POST "$NOTIFICATION_WEBHOOK" \
        -H 'Content-Type: application/json' \
        -d "{\"status\": \"$status\", \"message\": \"$message\", \"timestamp\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"}" \
        2>/dev/null || true
}

# Check service health
check_service_health() {
    local max_attempts=$MAX_RETRIES
    local attempt=0
    
    log_info "Checking service health at $HEALTH_CHECK_URL"
    
    while [ $attempt -lt $max_attempts ]; do
        local http_code=$(curl -s -o /dev/null -w "%{http_code}" "$HEALTH_CHECK_URL" 2>/dev/null || echo "000")
        
        if [ "$http_code" = "200" ]; then
            log_success "Service health check passed (HTTP $http_code)"
            return 0
        fi
        
        attempt=$((attempt + 1))
        log_warn "Service health check failed (HTTP $http_code) - Attempt $attempt/$max_attempts"
        
        if [ $attempt -lt $max_attempts ]; then
            sleep $HEALTH_CHECK_INTERVAL
        fi
    done
    
    log_error "Service failed health check after $max_attempts attempts"
    return 1
}

# Get current service status
get_service_status() {
    log_info "Current service status:"
    docker-compose -f "$COMPOSE_FILE" ps
}

# Create backup of current state
backup_current_state() {
    local timestamp=$(date +%Y%m%d-%H%M%S)
    local backup_dir="./backups/deployment-$timestamp"
    
    log_info "Creating backup of current state to $backup_dir"
    mkdir -p "$backup_dir"
    
    # Backup docker-compose file
    cp "$COMPOSE_FILE" "$backup_dir/"
    
    # Backup environment
    if [ -f ".env" ]; then
        cp ".env" "$backup_dir/.env.backup"
    fi
    
    # Dump database (if using PostgreSQL in compose)
    if docker-compose -f "$COMPOSE_FILE" ps db &>/dev/null; then
        log_info "Backing up database..."
        docker-compose -f "$COMPOSE_FILE" exec -T db pg_dump -U postgres hotel_booking \
            | gzip > "$backup_dir/database-$timestamp.sql.gz" || log_warn "Database backup failed"
    fi
    
    log_success "Backup created at $backup_dir"
    echo "$backup_dir"
}

# Pull latest images
pull_latest_images() {
    log_info "Pulling latest container images..."
    
    docker-compose -f "$COMPOSE_FILE" pull --quiet
    
    if [ $? -eq 0 ]; then
        log_success "Container images pulled successfully"
        return 0
    else
        log_error "Failed to pull container images"
        return 1
    fi
}

# Perform rolling update for a service
rolling_update_service() {
    local service=$1
    local replica_count=${2:-1}
    
    log_info "Starting rolling update for service: $service"
    
    # Get current container count
    local current_containers=$(docker-compose -f "$COMPOSE_FILE" ps "$service" | grep "$service" | wc -l)
    
    if [ "$current_containers" -eq 0 ]; then
        log_warn "Service $service has no running containers"
        return 1
    fi
    
    log_info "Found $current_containers running containers for $service"
    
    # Stop and restart the service
    log_info "Stopping service: $service"
    docker-compose -f "$COMPOSE_FILE" stop "$service"
    
    log_info "Starting updated service: $service"
    docker-compose -f "$COMPOSE_FILE" up -d "$service"
    
    # Wait for service to be healthy
    log_info "Waiting for $service to become healthy..."
    sleep 5
    
    if check_service_health; then
        log_success "Service $service updated and healthy"
        return 0
    else
        log_error "Service $service failed health check after update"
        return 1
    fi
}

# Rollback to previous state
rollback_deployment() {
    local backup_dir=$1
    
    if [ -z "$backup_dir" ] || [ ! -d "$backup_dir" ]; then
        log_error "Invalid backup directory: $backup_dir"
        return 1
    fi
    
    log_warn "Rolling back to backup in $backup_dir"
    
    # Restore docker-compose file
    if [ -f "$backup_dir/$(basename $COMPOSE_FILE)" ]; then
        cp "$backup_dir/$(basename $COMPOSE_FILE)" "$COMPOSE_FILE"
        log_info "Restored docker-compose configuration"
    fi
    
    # Restore environment if backup exists
    if [ -f "$backup_dir/.env.backup" ]; then
        cp "$backup_dir/.env.backup" ".env"
        log_info "Restored environment configuration"
    fi
    
    # Stop current services
    log_info "Stopping current services..."
    docker-compose -f "$COMPOSE_FILE" down
    
    # Start previous version
    log_info "Starting previous version..."
    docker-compose -f "$COMPOSE_FILE" up -d
    
    # Wait and check health
    sleep 10
    if check_service_health; then
        log_success "Rollback completed successfully"
        send_notification "rollback_success" "Deployment rolled back successfully"
        return 0
    else
        log_error "Rollback completed but service is unhealthy"
        send_notification "rollback_failed" "Rollback completed but service is unhealthy"
        return 1
    fi
}

# Main deployment function
main() {
    log_info "=========================================="
    log_info "Starting Hotel Booking System Deployment"
    log_info "=========================================="
    
    # Check prerequisites
    if ! command -v docker-compose &> /dev/null; then
        log_error "docker-compose is not installed"
        exit 1
    fi
    
    if ! command -v curl &> /dev/null; then
        log_error "curl is not installed"
        exit 1
    fi
    
    if [ ! -f "$COMPOSE_FILE" ]; then
        log_error "Compose file not found: $COMPOSE_FILE"
        exit 1
    fi
    
    # Display current status
    get_service_status
    
    # Create backup
    BACKUP_DIR=$(backup_current_state)
    
    # Pre-deployment health check
    log_info "Running pre-deployment health check..."
    if ! check_service_health; then
        log_warn "Pre-deployment health check failed, but continuing with deployment"
    fi
    
    # Pull latest images
    if ! pull_latest_images; then
        log_error "Failed to pull latest images"
        send_notification "deployment_failed" "Failed to pull latest container images"
        exit 1
    fi
    
    # Perform rolling update
    log_info "Performing rolling update..."
    
    # Update backend service
    if rolling_update_service "backend"; then
        log_success "Backend service updated successfully"
    else
        log_error "Backend service update failed"
        if [ "$ROLLBACK_ON_FAILURE" = true ]; then
            log_info "Rolling back deployment..."
            rollback_deployment "$BACKUP_DIR"
        fi
        send_notification "deployment_failed" "Backend service update failed"
        exit 1
    fi
    
    # Update frontend service
    if rolling_update_service "frontend"; then
        log_success "Frontend service updated successfully"
    else
        log_error "Frontend service update failed"
        if [ "$ROLLBACK_ON_FAILURE" = true ]; then
            log_info "Rolling back deployment..."
            rollback_deployment "$BACKUP_DIR"
        fi
        send_notification "deployment_failed" "Frontend service update failed"
        exit 1
    fi
    
    # Final health check
    log_info "Running post-deployment health check..."
    if ! check_service_health; then
        log_error "Post-deployment health check failed"
        if [ "$ROLLBACK_ON_FAILURE" = true ]; then
            log_info "Rolling back deployment..."
            rollback_deployment "$BACKUP_DIR"
        fi
        send_notification "deployment_failed" "Post-deployment health check failed"
        exit 1
    fi
    
    # Display final status
    get_service_status
    
    log_success "=========================================="
    log_success "Deployment completed successfully!"
    log_success "=========================================="
    log_info "Backup preserved at: $BACKUP_DIR"
    
    send_notification "deployment_success" "Hotel Booking System deployed successfully"
}

# Run main function
main "$@"
