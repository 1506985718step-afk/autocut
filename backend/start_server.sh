#!/bin/bash

echo "========================================"
echo "DaVinci Resolve API Server Launcher"
echo "========================================"
echo ""

# 检查 Python 是否安装
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] Python3 未安装"
    echo "请安装 Python 3.8 或更高版本"
    exit 1
fi

echo "[INFO] Python 已安装: $(python3 --version)"
echo ""

# 检查虚拟环境
if [ ! -d "venv" ]; then
    echo "[INFO] 创建虚拟环境..."
    python3 -m venv venv
    if [ $? -ne 0 ]; then
        echo "[ERROR] 创建虚拟环境失败"
        exit 1
    fi
fi

# 激活虚拟环境
echo "[INFO] 激活虚拟环境..."
source venv/bin/activate

# 安装依赖
echo "[INFO] 检查并安装依赖..."
pip install -r requirements.txt --quiet

if [ $? -ne 0 ]; then
    echo "[ERROR] 安装依赖失败"
    exit 1
fi

echo ""
echo "========================================"
echo "启动服务器..."
echo "========================================"
echo ""

# 启动服务器
python3 resolve_api_server.py
