#!/bin/bash

# Hotel Booking System - Rollback Script
# Automatic rollback to previous deployment version
# Usage: ./rollback.sh [backup_directory]

set -e

# Configuration
BACKUPS_DIR="${BACKUPS_DIR:-./backups}"
HEALTH_CHECK_URL="${HEALTH_CHECK_URL:-http://localhost:5000/api/health}"
HEALTH_CHECK_TIMEOUT=300
HEALTH_CHECK_INTERVAL=5
MAX_RETRIES=60

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Logging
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

# Check service health
check_service_health() {
    local attempt=0
    
    while [ $attempt -lt $MAX_RETRIES ]; do
        local http_code=$(curl -s -o /dev/null -w "%{http_code}" "$HEALTH_CHECK_URL" 2>/dev/null || echo "000")
        
        if [ "$http_code" = "200" ]; then
            log_success "Service is healthy (HTTP $http_code)"
            return 0
        fi
        
        attempt=$((attempt + 1))
        log_warn "Health check failed (HTTP $http_code) - Attempt $attempt/$MAX_RETRIES"
        
        if [ $attempt -lt $MAX_RETRIES ]; then
            sleep $HEALTH_CHECK_INTERVAL
        fi
    done
    
    log_error "Service health check failed after $MAX_RETRIES attempts"
    return 1
}

# List available backups
list_backups() {
    log_info "Available backups:"
    
    if [ ! -d "$BACKUPS_DIR" ] || [ -z "$(ls -A $BACKUPS_DIR 2>/dev/null)" ]; then
        log_error "No backups found in $BACKUPS_DIR"
        return 1
    fi
    
    ls -1dt "$BACKUPS_DIR"/deployment-* 2>/dev/null | head -10 | nl
}

# Select backup to restore
select_backup() {
    local backup_dir=$1
    
    if [ -z "$backup_dir" ]; then
        log_error "Backup directory not specified"
        return 1
    fi
    
    if [ ! -d "$backup_dir" ]; then
        log_error "Backup directory does not exist: $backup_dir"
        return 1
    fi
    
    log_info "Selected backup: $backup_dir"
    echo "$backup_dir"
}

# Restore from backup
restore_from_backup() {
    local backup_dir=$1
    
    log_info "=========================================="
    log_info "Starting Rollback Procedure"
    log_info "=========================================="
    
    # Confirm backup exists
    if [ ! -d "$backup_dir" ]; then
        log_error "Backup directory not found: $backup_dir"
        return 1
    fi
    
    log_warn "Restoring from backup: $backup_dir"
    
    # Get backup timestamp
    local timestamp=$(basename "$backup_dir" | sed 's/deployment-//')
    log_info "Backup timestamp: $timestamp"
    
    # Stop current services
    log_info "Stopping current services..."
    docker-compose down
    
    if [ $? -ne 0 ]; then
        log_error "Failed to stop services"
        return 1
    fi
    
    # Restore docker-compose file
    if [ -f "$backup_dir/docker-compose.prod.yml" ]; then
        log_info "Restoring docker-compose configuration..."
        cp "$backup_dir/docker-compose.prod.yml" docker-compose.prod.yml
        log_success "Docker-compose configuration restored"
    elif [ -f "$backup_dir/docker-compose.yml" ]; then
        log_info "Restoring docker-compose configuration..."
        cp "$backup_dir/docker-compose.yml" docker-compose.yml
        log_success "Docker-compose configuration restored"
    else
        log_error "No docker-compose file found in backup"
        return 1
    fi
    
    # Restore environment file if available
    if [ -f "$backup_dir/.env.backup" ]; then
        log_info "Restoring environment configuration..."
        cp "$backup_dir/.env.backup" .env
        log_success "Environment configuration restored"
    fi
    
    # Start services with backed-up configuration
    log_info "Starting services from backup..."
    docker-compose -f docker-compose.prod.yml up -d
    
    if [ $? -ne 0 ]; then
        log_error "Failed to start services"
        return 1
    fi
    
    # Wait for services to initialize
    log_info "Waiting for services to initialize..."
    sleep 10
    
    # Check service health
    if ! check_service_health; then
        log_error "Service health check failed after rollback"
        return 1
    fi
    
    # Verify services are running
    log_info "Verifying service status..."
    docker-compose ps
    
    log_success "=========================================="
    log_success "Rollback completed successfully!"
    log_success "=========================================="
    log_info "Services restored from: $backup_dir"
    
    return 0
}

# Main function
main() {
    local backup_argument=$1
    
    log_info "=========================================="
    log_info "Hotel Booking System - Rollback Procedure"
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
    
    # Determine backup to restore
    local backup_dir=""
    
    if [ -n "$backup_argument" ]; then
        # Backup specified as argument
        backup_dir="$backup_argument"
    else
        # No argument provided, show list and use latest
        if list_backups; then
            # Use the most recent backup
            backup_dir=$(ls -1dt "$BACKUPS_DIR"/deployment-* 2>/dev/null | head -1)
            
            if [ -z "$backup_dir" ]; then
                log_error "No backups found"
                exit 1
            fi
            
            log_info "Using latest backup: $backup_dir"
        else
            exit 1
        fi
    fi
    
    # Confirm backup selection
    if ! select_backup "$backup_dir"; then
        exit 1
    fi
    
    # Ask for confirmation
    log_warn "This will restore the system from backup: $backup_dir"
    read -p "Are you sure you want to proceed with rollback? (yes/no): " -r confirmation
    
    if [[ ! $confirmation =~ ^[Yy][Ee][Ss]$ ]]; then
        log_warn "Rollback cancelled by user"
        exit 0
    fi
    
    # Perform restoration
    if restore_from_backup "$backup_dir"; then
        log_success "Rollback completed successfully"
        
        # Display summary
        log_info ""
        log_info "Rollback Summary:"
        log_info "- Source backup: $backup_dir"
        log_info "- Timestamp: $(date '+%Y-%m-%d %H:%M:%S')"
        log_info "- Health status: HEALTHY"
        log_info ""
        
        exit 0
    else
        log_error "Rollback failed"
        exit 1
    fi
}

# Handle script arguments
if [ "$1" = "-h" ] || [ "$1" = "--help" ]; then
    cat << EOF
Hospital Booking System - Rollback Script
Usage: ./rollback.sh [backup_directory]

Options:
  [backup_directory]  Specific backup directory to restore from
                     If not provided, restores from latest backup
  -h, --help         Show this help message
  -l, --list         List available backups

Examples:
  ./rollback.sh                              # Rollback to latest backup
  ./rollback.sh ./backups/deployment-20240101-120000  # Rollback to specific backup
  ./rollback.sh --list                       # List available backups

EOF
    exit 0
elif [ "$1" = "-l" ] || [ "$1" = "--list" ]; then
    list_backups
    exit $?
fi

# Run main function
main "$@"
