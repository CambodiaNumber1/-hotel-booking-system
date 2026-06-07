#!/usr/bin/env bash

# Script to setup GitHub Secrets for Hotel Booking System

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  GitHub Secrets Setup${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Check if GitHub CLI is installed
if ! command -v gh &> /dev/null; then
    echo -e "${RED}❌ GitHub CLI is not installed${NC}"
    echo "Install from: https://cli.github.com/"
    exit 1
fi

echo -e "${GREEN}✓ GitHub CLI found${NC}\n"

# Check authentication
if ! gh auth status &> /dev/null; then
    echo -e "${YELLOW}Authenticating with GitHub...${NC}"
    gh auth login
fi

# Get repository information
REPO=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
echo -e "${GREEN}Repository: $REPO${NC}\n"

# Function to set secret
set_secret() {
    local name=$1
    local prompt=$2
    
    read -sp "${YELLOW}Enter $prompt: ${NC}" value
    echo ""
    
    if [ -z "$value" ]; then
        echo -e "${YELLOW}⚠️  Skipping $name${NC}"
        return
    fi
    
    echo "$value" | gh secret set "$name" --repo "$REPO"
    echo -e "${GREEN}✓ Set $name${NC}"
}

# Development Secrets
echo -e "${BLUE}Development Secrets:${NC}\n"
set_secret "DEV_DB_PASSWORD" "Development DB Password"
set_secret "DEV_JWT_SECRET" "Development JWT Secret (32+ chars)"
set_secret "DEV_GRAFANA_PASSWORD" "Development Grafana Admin Password"

# Production Secrets
echo -e "\n${BLUE}Production Secrets:${NC}\n"
set_secret "PROD_DB_PASSWORD" "Production DB Password"
set_secret "PROD_JWT_SECRET" "Production JWT Secret (32+ chars)"
set_secret "PROD_GRAFANA_PASSWORD" "Production Grafana Admin Password"

# AWS Secrets (optional)
echo -e "\n${BLUE}AWS Credentials (optional):${NC}\n"
read -p "${YELLOW}Setup AWS credentials? (y/n): ${NC}" aws_setup
if [ "$aws_setup" = "y" ]; then
    set_secret "AWS_ACCESS_KEY_ID" "AWS Access Key ID"
    set_secret "AWS_SECRET_ACCESS_KEY" "AWS Secret Access Key"
    set_secret "PROD_AWS_ACCESS_KEY_ID" "Production AWS Access Key ID"
    set_secret "PROD_AWS_SECRET_ACCESS_KEY" "Production AWS Secret Access Key"
fi

# Optional Integration Tokens
echo -e "\n${BLUE}Integration Tokens (optional):${NC}\n"
read -p "${YELLOW}Setup integration tokens? (y/n): ${NC}" integrations
if [ "$integrations" = "y" ]; then
    set_secret "CODECOV_TOKEN" "Codecov Token (optional)"
    set_secret "SONAR_TOKEN" "SonarCloud Token (optional)"
fi

# Notifications (optional)
echo -e "\n${BLUE}Notifications (optional):${NC}\n"
read -p "${YELLOW}Setup notifications? (y/n): ${NC}" notifications
if [ "$notifications" = "y" ]; then
    set_secret "SLACK_WEBHOOK" "Slack Webhook URL (optional)"
fi

# Display current secrets
echo -e "\n${BLUE}Current Secrets:${NC}\n"
gh secret list --repo "$REPO" || echo "No secrets configured"

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}✅ Secrets setup complete!${NC}"
echo -e "${GREEN}========================================${NC}\n"

echo -e "${YELLOW}Next steps:${NC}"
echo "1. Verify secrets in: https://github.com/$REPO/settings/secrets/actions"
echo "2. Push code to trigger workflows"
echo "3. Monitor progress in: https://github.com/$REPO/actions"
echo ""
