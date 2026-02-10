#!/bin/bash

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo ""
echo "========================================"
echo "  AutoCut AI Director - 一键启动"
echo "========================================"
echo ""

# 检查 Node.js
echo -e "${BLUE}[1/4]${NC} 检查 Node.js..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}[ERROR]${NC} Node.js 未安装"
    echo "请从 https://nodejs.org/ 下载并安装"
    exit 1
fi
echo -e "${GREEN}[OK]${NC} Node.js 已安装: $(node --version)"
echo ""

# 检查依赖
echo -e "${BLUE}[2/4]${NC} 检查前端依赖..."
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}[INFO]${NC} 安装前端依赖..."
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}[ERROR]${NC} 安装失败"
        exit 1
    fi
fi
echo -e "${GREEN}[OK]${NC} 前端依赖已就绪"
echo ""

# 询问运行模式
echo -e "${BLUE}[3/4]${NC} 配置运行模式"
echo ""
echo "选择运行模式:"
echo "  1. 开发模式 (仅前端，使用 Mock 数据)"
echo "  2. 完整模式 (前端 + 后端 + DaVinci Resolve)"
echo ""
read -p "请输入选项 (1 或 2): " mode

if [ "$mode" == "2" ]; then
    echo ""
    echo -e "${YELLOW}[INFO]${NC} 启动完整模式..."
    echo ""
    
    # 检查 Python
    if ! command -v python3 &> /dev/null; then
        echo -e "${RED}[ERROR]${NC} Python3 未安装"
        echo "请安装 Python 3.8 或更高版本"
        exit 1
    fi
    
    # 启动后端服务器（后台）
    echo -e "${YELLOW}[INFO]${NC} 启动后端服务器..."
    cd backend
    chmod +x start_server.sh
    ./start_server.sh &
    BACKEND_PID=$!
    cd ..
    
    echo -e "${YELLOW}[INFO]${NC} 等待后端服务器启动..."
    sleep 5
    echo ""
fi

# 启动前端
echo -e "${BLUE}[4/4]${NC} 启动前端应用..."
echo ""
echo "========================================"
echo "  应用启动中..."
echo "========================================"
echo ""
echo -e "${GREEN}前端地址:${NC} http://localhost:3000"
if [ "$mode" == "2" ]; then
    echo -e "${GREEN}后端地址:${NC} http://localhost:9000"
fi
echo ""
echo "按 Ctrl+C 停止服务器"
echo "========================================"
echo ""

# 捕获 Ctrl+C
trap "echo ''; echo '正在停止服务器...'; [ ! -z '$BACKEND_PID' ] && kill $BACKEND_PID 2>/dev/null; exit" INT

npm run dev
