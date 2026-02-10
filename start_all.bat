@echo off
title AutoCut AI Director - Launcher
color 0A

echo.
echo ========================================
echo   AutoCut AI Director - 一键启动
echo ========================================
echo.

REM 检查 Node.js
echo [1/4] 检查 Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js 未安装
    echo 请从 https://nodejs.org/ 下载并安装
    pause
    exit /b 1
)
echo [OK] Node.js 已安装
echo.

REM 检查依赖
echo [2/4] 检查前端依赖...
if not exist "node_modules" (
    echo [INFO] 安装前端依赖...
    call npm install
    if errorlevel 1 (
        echo [ERROR] 安装失败
        pause
        exit /b 1
    )
)
echo [OK] 前端依赖已就绪
echo.

REM 询问是否启动后端
echo [3/4] 配置运行模式
echo.
echo 选择运行模式:
echo   1. 开发模式 (仅前端，使用 Mock 数据)
echo   2. 完整模式 (前端 + 后端 + DaVinci Resolve)
echo.
set /p mode="请输入选项 (1 或 2): "

if "%mode%"=="2" (
    echo.
    echo [INFO] 启动完整模式...
    echo.
    
    REM 检查 Python
    python --version >nul 2>&1
    if errorlevel 1 (
        echo [ERROR] Python 未安装
        echo 请从 https://www.python.org/ 下载并安装
        pause
        exit /b 1
    )
    
    REM 启动后端服务器（新窗口）
    echo [INFO] 启动后端服务器...
    start "DaVinci Resolve API Server" cmd /k "cd backend && start_server.bat"
    
    echo [INFO] 等待后端服务器启动...
    timeout /t 5 /nobreak >nul
    echo.
)

REM 启动前端
echo [4/4] 启动前端应用...
echo.
echo ========================================
echo   应用启动中...
echo ========================================
echo.
echo 前端地址: http://localhost:3000
if "%mode%"=="2" (
    echo 后端地址: http://localhost:9000
)
echo.
echo 按 Ctrl+C 停止服务器
echo ========================================
echo.

npm run dev
