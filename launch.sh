#!/bin/bash

# Birthday Website Launcher - Install dependencies and start servers

echo ""
echo "========================================"
echo "  Happy Birthday Website Launcher"
echo "========================================"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is not installed"
    echo "Please install Python 3 from https://www.python.org/"
    exit 1
fi

echo "[1/3] Checking Python packages..."

# Install requirements
if ! python3 -c "import cv2" 2>/dev/null; then
    echo "[2/3] Installing required packages..."
    pip3 install -r requirements.txt
    if [ $? -ne 0 ]; then
        echo "Error: Failed to install packages"
        exit 1
    fi
else
    echo "[2/3] Packages already installed"
fi

echo ""
echo "========================================"
echo "  Starting Services"
echo "========================================"
echo ""
echo "[3/3] Starting Face Detection and Web Server..."
echo ""
echo "Your birthday website will open at: http://localhost:8000"
echo ""
echo "Instructions:"
echo "  1. Allow camera access when prompted"
echo "  2. Position your face in front of the camera"
echo "  3. BLOW at the camera to blow out the candles!"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Start Python face detection in background
python3 face_detection.py &
PYTHON_PID=$!

# Small delay to ensure Python server starts
sleep 2

# Start web server
echo "Starting web server..."
python3 -m http.server 8000

# Clean up on exit
trap "kill $PYTHON_PID 2>/dev/null" EXIT
