#!/bin/bash

# Simple PostgreSQL Docker Startup Script

echo "🐘 Starting PostgreSQL with Docker..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop first."
    exit 1
fi

# Use docker-compose or docker compose
if command -v docker-compose >/dev/null 2>&1; then
    DOCKER_CMD="docker-compose"
elif docker compose version >/dev/null 2>&1; then
    DOCKER_CMD="docker compose"
else
    echo "❌ docker-compose not found. Install it first."
    exit 1
fi

# Stop existing containers
echo "🧹 Stopping existing containers..."
$DOCKER_CMD down >/dev/null 2>&1

# Start PostgreSQL
echo "🚀 Starting PostgreSQL..."
$DOCKER_CMD up postgres -d

# Wait for PostgreSQL
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 5

# Check if PostgreSQL is ready
if $DOCKER_CMD exec postgres pg_isready -U shortener_user -d shortener >/dev/null 2>&1; then
    echo ""
    echo "✅ PostgreSQL is running!"
    echo ""
    echo "📊 Database Connection:"
    echo "   Host:     localhost"
    echo "   Port:     5432"
    echo "   Database: shortener"
    echo "   User:     shortener_user"
    echo "   Password: shortener_pass"
    echo ""
    echo "🔧 Commands:"
    echo "   Connect:  psql -h localhost -p 5432 -U shortener_user -d shortener"
    echo "   Stop:     $DOCKER_CMD down"
    echo "   Logs:     $DOCKER_CMD logs -f postgres"
    echo ""
    echo "📋 Tables created:"
    echo "   - urls (short_id, original_url, created_at, owner_id, enable_pay_per_use, fee)"
    echo "   - metrics (short_id, click_timestamp, ip_address, paid_amount, user_agent, referrer)"
else
    echo "❌ PostgreSQL failed to start"
    echo "Check logs: $DOCKER_CMD logs postgres"
    exit 1
fi
