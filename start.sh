#!/bin/bash

echo ""
echo "================================================"
echo "  IAmSimple - AI Desktop Assistant"
echo "================================================"
echo ""
echo "Starting application with tray icon..."
echo ""

# Kill any existing processes on ports 5173-5175
for port in {5173..5175}; do
    lsof -ti:$port | xargs kill -9 2>/dev/null || true
done

echo "Cleaned up any existing processes"
echo ""

# Start the application
npm run dev
