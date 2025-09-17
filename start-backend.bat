@echo off
echo Starting Buldhana Grievance System Backend...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

echo Node.js is installed. Checking npm...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm is not available
    echo Please reinstall Node.js from https://nodejs.org/
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

REM Navigate to backend directory
cd /d "%~dp0backend"

REM Check if package.json exists
if not exist package.json (
    echo ERROR: package.json not found in backend directory
    echo Make sure you're running this from the correct location
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

REM Check if node_modules exists, if not install dependencies
if not exist node_modules (
    echo Installing dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install dependencies
        echo Press any key to exit...
        pause >nul
        exit /b 1
    )
)

REM Start the server
echo.
echo Starting the backend server on http://localhost:5000
echo Press Ctrl+C to stop the server
echo.
npm run dev
