#!/bin/bash
# HomeHarbor - Start both the storefront and order automation server
# Usage: bash start.sh

echo "╔════════════════════════════════════════╗"
echo "║      HomeHarbor Launch Sequence        ║"
echo "╚════════════════════════════════════════╝"

# Kill any existing processes on our ports
pkill -f "vite" 2>/dev/null
pkill -f "node.*index.js" 2>/dev/null
sleep 1

# Start order automation server (port 3001)
echo ""
echo "→ Starting Order Automation Server (port 3001)..."
cd server
nohup node index.js > /tmp/homeharbor-server.log 2>&1 &
SERVER_PID=$!
echo "  Server PID: $SERVER_PID"
cd ..

# Start Vite dev server (port 5173)
echo "→ Starting Storefront Dev Server (port 5173)..."
nohup npm run dev > /tmp/homeharbor-dev.log 2>&1 &
VITE_PID=$!
echo "  Vite PID: $VITE_PID"

# Wait for servers to start
sleep 3

echo ""
echo "╔════════════════════════════════════════╗"
echo "║  HomeHarbor is running!               ║"
echo "║════════════════════════════════════════║"
echo "║  Storefront:  http://localhost:5173    ║"
echo "║  API Server:  http://localhost:3001    ║"
echo "║  Health:      http://localhost:3001/health  ║"
echo "╚════════════════════════════════════════╝"
echo ""
echo "To stop: pkill -f 'vite' && pkill -f 'node.*index.js'"