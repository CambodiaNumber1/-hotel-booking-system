#!/bin/bash

# Hotel Booking System - Test Runner Setup Script

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Hotel Booking System - Test Setup${NC}"
echo -e "${BLUE}========================================${NC}\n"

cd backend

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js found${NC}"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ npm found${NC}\n"

# Install dependencies
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
npm install
echo -e "${GREEN}✓ Dependencies installed${NC}\n"

# Install test dependencies
echo -e "${YELLOW}📦 Installing test dependencies...${NC}"
npm install --save-dev jest supertest jest-junit
echo -e "${GREEN}✓ Test dependencies installed${NC}\n"

# Run tests
echo -e "${YELLOW}🧪 Running tests...${NC}\n"
npm test

# Generate coverage
echo -e "\n${YELLOW}📊 Generating coverage report...${NC}"
npm run test:coverage || npm test -- --coverage
echo -e "${GREEN}✓ Coverage report generated${NC}\n"

# Summary
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✅ Test Setup Complete!${NC}"
echo -e "${GREEN}========================================${NC}\n"

echo -e "${BLUE}Test Results:${NC}"
if [ -d "coverage/lcov-report" ]; then
    echo "  Coverage report: coverage/lcov-report/index.html"
fi

echo -e "\n${BLUE}Useful Commands:${NC}"
echo "  npm test                    # Run all tests"
echo "  npm test -- --watch         # Watch mode"
echo "  npm test -- --coverage      # Coverage report"
echo "  npm test -- tests/auth.test.js   # Run specific suite"
echo ""
