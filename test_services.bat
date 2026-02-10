@echo off
title AutoCut AI Director - Service Test
color 0B

echo.
echo ============================================================
echo   AutoCut AI Director - Service Health Check
echo ============================================================
echo.

echo [1/3] Testing Frontend (http://localhost:3000)...
curl -s http://localhost:3000 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] Frontend is running
) else (
    echo [FAIL] Frontend is not responding
)
echo.

echo [2/3] Testing Backend Health (http://localhost:9000/api/health)...
curl -s http://localhost:9000/api/health >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] Backend is running
    curl -s http://localhost:9000/api/health
) else (
    echo [FAIL] Backend is not responding
)
echo.

echo [3/3] Testing DaVinci Resolve Connection...
curl -s http://localhost:9000/api/status 2>nul
if %ERRORLEVEL% EQU 0 (
    echo.
    echo [INFO] Backend responded (check JSON above for connection status)
) else (
    echo [FAIL] Cannot check Resolve connection (backend not running)
)
echo.

echo ============================================================
echo   Test Complete
echo ============================================================
echo.
echo Summary:
echo   - Frontend:  http://localhost:3000
echo   - Backend:   http://localhost:9000
echo   - API Docs:  See INTEGRATION_TEST.md
echo.
pause
