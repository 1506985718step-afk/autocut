#!/usr/bin/env python3
"""
检查 DaVinci Resolve 路径
"""

import os
import sys

# 导入配置
try:
    from config import CUSTOM_RESOLVE_PATH
except ImportError:
    CUSTOM_RESOLVE_PATH = None

def check_resolve_path():
    """检查 Resolve 路径"""
    print("=" * 60)
    print("🔍 检查 DaVinci Resolve 安装路径")
    print("=" * 60)
    print()
    
    # 检查自定义路径
    if CUSTOM_RESOLVE_PATH:
        print(f"📝 配置的自定义路径: {CUSTOM_RESOLVE_PATH}")
        if os.path.exists(CUSTOM_RESOLVE_PATH):
            print("✅ 路径存在")
            print()
            print("=" * 60)
            print("🎉 路径验证成功！")
            print("=" * 60)
            print()
            print("下一步:")
            print("1. 启动 DaVinci Resolve")
            print("2. 在 Preferences > System > General 中启用 External scripting")
            print("3. 运行: python resolve_api_server.py")
            return True
        else:
            print("❌ 路径不存在")
            print()
            print("请检查:")
            print(f"1. 文件是否存在: {CUSTOM_RESOLVE_PATH}")
            print("2. 路径是否正确")
            print("3. 是否有访问权限")
            return False
    else:
        print("⚠️  未配置自定义路径")
        print()
        print("正在检查默认路径...")
        
        # 检查默认路径
        default_paths = [
            r"D:\DaVinciResolve\Resolve.exe",
            r"C:\Program Files\Blackmagic Design\DaVinci Resolve\Resolve.exe",
            r"C:\Program Files (x86)\Blackmagic Design\DaVinci Resolve\Resolve.exe",
        ]
        
        found = False
        for path in default_paths:
            print(f"  检查: {path}")
            if os.path.exists(path):
                print(f"  ✅ 找到!")
                print()
                print("=" * 60)
                print("🎉 找到 DaVinci Resolve!")
                print("=" * 60)
                print()
                print(f"路径: {path}")
                print()
                print("建议:")
                print("1. 编辑 backend/config.py")
                print(f"2. 设置 CUSTOM_RESOLVE_PATH = r\"{path}\"")
                print("3. 保存文件")
                found = True
                break
        
        if not found:
            print()
            print("=" * 60)
            print("❌ 未找到 DaVinci Resolve")
            print("=" * 60)
            print()
            print("请手动配置:")
            print("1. 找到 Resolve.exe 的完整路径")
            print("2. 编辑 backend/config.py")
            print("3. 设置 CUSTOM_RESOLVE_PATH = r\"你的路径\\Resolve.exe\"")
        
        return found

if __name__ == '__main__':
    success = check_resolve_path()
    sys.exit(0 if success else 1)
