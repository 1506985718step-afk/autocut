"""
DaVinci Resolve API Server 配置文件
"""

import os

# DaVinci Resolve 自定义路径
# 如果你的 Resolve 安装在非标准位置，请在这里指定完整路径
CUSTOM_RESOLVE_PATH = r"D:\DaVinciResolve\Resolve.exe"

# 服务器配置
SERVER_HOST = '0.0.0.0'
SERVER_PORT = 9000
DEBUG_MODE = False

# API 配置
CORS_ORIGINS = '*'  # 生产环境建议设置具体的域名

# 日志配置
LOG_LEVEL = 'INFO'  # DEBUG, INFO, WARNING, ERROR

# 超时配置
RESOLVE_STARTUP_TIMEOUT = 30  # 秒
API_REQUEST_TIMEOUT = 60  # 秒
