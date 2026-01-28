@echo off
REM Birthday Website Launcher - Install dependencies and start servers

echo.
echo ========================================
echo   Happy Birthday Website Launcher
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    echo Please install Python 3.11+ from https://www.python.org/
    pause
    exit /b 1
)

echo [1/3] Checking Python packages...
pip show opencv-python >nul 2>&1
if errorlevel 1 (
    echo [2/3] Installing required packages...
    pip install -r requirements.txt
    if errorlevel 1 (
        echo Error: Failed to install packages
        pause
        exit /b 1
    )
) else (
    echo [2/3] Packages already installed
)

echo.
echo ========================================
echo   Starting Services
echo ========================================
echo.
echo [3/3] Starting Face Detection and Web Server...
echo.
echo Your birthday website will open at: http://localhost:8000
echo.
echo Instructions:
echo   1. Allow camera access when prompted
echo   2. Position your face in front of the camera
echo   3. BLOW at the camera to blow out the candles!
echo.
echo Press Ctrl+C to stop all servers
echo.

REM Start Python face detection in background
start "Face Detection" python face_detection.py

REM Small delay to ensure Python server starts
timeout /t 2 /nobreak

REM Start web server
echo Starting web server...
python -m http.server 8000

pause
