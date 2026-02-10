@echo off
echo ========================================
echo DaVinci Resolve API Server Launcher
echo ========================================
echo.

REM 检查 Python 是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python 未安装或未添加到 PATH
    echo 请从 https://www.python.org/ 下载并安装 Python
    pause
    exit /b 1
)

echo [INFO] Python 已安装
echo.

REM 检查虚拟环境
if not exist "venv" (
    echo [INFO] 创建虚拟环境...
    python -m venv venv
    if errorlevel 1 (
        echo [ERROR] 创建虚拟环境失败
        pause
        exit /b 1
    )
)

REM 激活虚拟环境
echo [INFO] 激活虚拟环境...
call venv\Scripts\activate.bat

REM 安装依赖
echo [INFO] 检查并安装依赖...
pip install -r requirements.txt --quiet

if errorlevel 1 (
    echo [ERROR] 安装依赖失败
    pause
    exit /b 1
)

echo.
echo ========================================
echo 启动服务器...
echo ========================================
echo.

REM 启动服务器
python resolve_api_server.py

pause
