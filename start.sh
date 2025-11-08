#!/bin/bash

# URL Shortener Docker Startup Script

echo "🚀 Starting URL Shortener with Docker..."

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    echo "   On macOS: Open Docker Desktop"
    echo "   On Linux: sudo systemctl start docker"
    exit 1
fi

# Check if docker-compose or docker compose is available
if command_exists docker-compose; then
    DOCKER_COMPOSE_CMD="docker-compose"
elif docker compose version >/dev/null 2>&1; then
    DOCKER_COMPOSE_CMD="docker compose"
else
    echo "❌ docker-compose is not installed."
    echo "   Install with: pip install docker-compose"
    exit 1
fi

# Stop and remove existing containers
echo "🧹 Cleaning up existing containers..."
$DOCKER_COMPOSE_CMD down --volumes --remove-orphans 2>/dev/null || true

# Build and start services
echo "🏗️  Building and starting services..."
$DOCKER_COMPOSE_CMD up --build -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 15

# Function to check if a service is healthy
check_service() {
    local service_name=$1
    local url=$2
    local max_attempts=30
    local attempt=1

    echo "   Checking $service_name..."
    while [ $attempt -le $max_attempts ]; do
        if curl -f -s "$url" > /dev/null 2>&1; then
            echo "   ✅ $service_name is ready!"
            return 0
        fi
        echo "   ⏳ Waiting for $service_name (attempt $attempt/$max_attempts)..."
        sleep 2
        ((attempt++))
    done
    echo "   ❌ $service_name failed to start"
    return 1
}

# Check services
services_ready=true

# Check PostgreSQL using pg_isready
echo "   Checking PostgreSQL..."
if $DOCKER_COMPOSE_CMD exec postgres pg_isready -U shortener_user -d shortener >/dev/null 2>&1; then
    echo "   ✅ PostgreSQL is ready!"
else
    echo "   ❌ PostgreSQL is not ready"
    services_ready=false
fi

# Check Backend API
if ! check_service "Backend API" "http://localhost:3000/health"; then
    services_ready=false
fi

if $services_ready; then
    echo ""
    echo "🎉 Backend services are running!"
    echo ""
    echo "🌐 Application URLs:"
    echo "   Backend API:        http://localhost:3000"
    echo "   API Health Check:   http://localhost:3000/health"
    echo "   API Docs:           http://localhost:3000/api"
    echo ""
    echo "📊 Database:"
    echo "   PostgreSQL:         localhost:5432"
    echo "   Database:           shortener"
    echo "   User:               shortener_user"
    echo "   Password:           shortener_pass"
    echo ""
    echo "📋 Useful commands:"
    echo "   View logs:          $DOCKER_COMPOSE_CMD logs -f"
    echo "   View logs (backend): $DOCKER_COMPOSE_CMD logs -f backend"
    echo "   View logs (postgres): $DOCKER_COMPOSE_CMD logs -f postgres"
    echo "   Stop all:           $DOCKER_COMPOSE_CMD down"
    echo "   Restart:            $DOCKER_COMPOSE_CMD restart"
    echo "   Rebuild:            $DOCKER_COMPOSE_CMD up --build --force-recreate"
    echo ""
    echo "🧪 Test the API:"
    echo "   curl http://localhost:3000/health"
    echo "   curl -X POST http://localhost:3000/api/shorten \\"
    echo "     -H 'Content-Type: application/json' \\"
    echo "     -d '{\"url\":\"https://example.com\"}'"
    echo "   curl http://localhost:3000/api/metrics/abc123"
    echo ""
    echo "💡 Frontend local:"
    echo "   cd ../short-url-frontEnd && npm start"
    echo "   Then open: http://localhost:4200"
else
    echo ""
    echo "❌ Some services failed to start properly."
    echo "   Check logs with: $DOCKER_COMPOSE_CMD logs"
    echo "   Check status with: $DOCKER_COMPOSE_CMD ps"
    exit 1
fi
