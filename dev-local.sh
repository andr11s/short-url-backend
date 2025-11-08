#!/bin/bash

# Local Development Script

echo "🚀 Starting Backend in Local Development Mode..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "📋 Creating .env file from env.example..."
    cp env.example .env
    echo "✅ .env file created. Edit it if needed."
fi

# Check if PostgreSQL is running (Docker)
if docker ps | grep -q shortener-postgres; then
    echo "✅ PostgreSQL Docker container is running"
else
    echo "⚠️  PostgreSQL Docker container not found. Starting it..."
    ./start-postgres.sh
    sleep 5
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start the development server
echo "🔥 Starting development server..."
echo "   Backend will be available at: http://localhost:3000"
echo "   Health check: http://localhost:3000/health"
echo ""
echo "Press Ctrl+C to stop"
echo ""

npm run dev
