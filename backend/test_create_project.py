#!/usr/bin/env python3
"""
测试 DaVinci Resolve 项目创建
"""

import sys
import os

# 添加 Resolve API 路径
RESOLVE_SCRIPT_API = r"C:\ProgramData\Blackmagic Design\DaVinci Resolve\Support\Developer\Scripting\Modules"
os.environ["RESOLVE_SCRIPT_API"] = RESOLVE_SCRIPT_API
os.environ["RESOLVE_SCRIPT_LIB"] = r"D:\DaVinciResolve\fusionscript.dll"
sys.path.append(RESOLVE_SCRIPT_API)

print("=" * 60)
print("🧪 测试 DaVinci Resolve 项目创建")
print("=" * 60)

try:
    print("\n📦 正在导入 DaVinciResolveScript...")
    import DaVinciResolveScript as dvr_script
    print("✅ 导入成功")
    
    print("\n🔗 正在连接到 Resolve...")
    resolve = dvr_script.scriptapp("Resolve")
    
    if not resolve:
        print("❌ 无法连接到 Resolve")
        print("请确保:")
        print("1. DaVinci Resolve 正在运行")
        print("2. External scripting 已启用")
        sys.exit(1)
    
    print("✅ 连接成功")
    
    # 获取版本信息
    version = resolve.GetVersionString()
    print(f"📌 Resolve 版本: {version}")
    
    # 获取 Project Manager
    project_manager = resolve.GetProjectManager()
    print("✅ 获取 Project Manager 成功")
    
    # 创建新项目
    project_name = f"AutoCut_Test_{int(__import__('time').time())}"
    print(f"\n📝 正在创建项目: {project_name}")
    
    project = project_manager.CreateProject(project_name)
    
    if not project:
        print("❌ 创建项目失败")
        sys.exit(1)
    
    print("✅ 项目创建成功！")
    
    # 设置项目参数
    print("\n⚙️ 正在配置项目参数...")
    project.SetSetting('timelineFrameRate', '24')
    project.SetSetting('timelineResolutionWidth', '1920')
    project.SetSetting('timelineResolutionHeight', '1080')
    print("✅ 参数配置完成")
    
    # 获取当前项目信息
    current_project = project_manager.GetCurrentProject()
    if current_project:
        print(f"\n✅ 当前项目: {current_project.GetName()}")
    
    print("\n" + "=" * 60)
    print("🎉 测试成功！")
    print("=" * 60)
    print("\n请在 DaVinci Resolve 中查看新创建的项目")
    
except ImportError as e:
    print(f"❌ 导入失败: {e}")
    print("\n可能的原因:")
    print("1. DaVinci Resolve 未运行")
    print("2. Python API 路径不正确")
    sys.exit(1)
except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
