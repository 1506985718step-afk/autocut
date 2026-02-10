#!/usr/bin/env python3
"""
DaVinci Resolve 连接测试脚本
用于验证 Resolve API 是否正常工作
"""

import sys
import time

def test_resolve_connection():
    """测试 Resolve 连接"""
    print("=" * 60)
    print("🧪 DaVinci Resolve 连接测试")
    print("=" * 60)
    print()
    
    # 1. 测试导入
    print("📦 测试 1: 导入 DaVinciResolveScript 模块")
    try:
        import DaVinciResolveScript as dvr_script
        print("   ✅ 模块导入成功")
    except ImportError as e:
        print(f"   ❌ 模块导入失败: {e}")
        print()
        print("💡 解决方案:")
        print("   pip install DaVinciResolveScript")
        return False
    
    print()
    
    # 2. 测试连接
    print("🔌 测试 2: 连接到 DaVinci Resolve")
    try:
        resolve = dvr_script.scriptapp("Resolve")
        if resolve:
            print("   ✅ 连接成功")
        else:
            print("   ❌ 连接失败: Resolve 未运行")
            print()
            print("💡 解决方案:")
            print("   1. 启动 DaVinci Resolve")
            print("   2. 在 Preferences > System > General 中启用 External scripting")
            print("   3. 重启 DaVinci Resolve")
            return False
    except Exception as e:
        print(f"   ❌ 连接失败: {e}")
        return False
    
    print()
    
    # 3. 测试版本
    print("📌 测试 3: 获取 Resolve 版本")
    try:
        version = resolve.GetVersionString()
        print(f"   ✅ 版本: {version}")
    except Exception as e:
        print(f"   ❌ 获取版本失败: {e}")
        return False
    
    print()
    
    # 4. 测试 Project Manager
    print("📁 测试 4: 访问 Project Manager")
    try:
        project_manager = resolve.GetProjectManager()
        if project_manager:
            print("   ✅ Project Manager 可用")
        else:
            print("   ❌ Project Manager 不可用")
            return False
    except Exception as e:
        print(f"   ❌ 访问失败: {e}")
        return False
    
    print()
    
    # 5. 测试当前项目
    print("🎬 测试 5: 检查当前项目")
    try:
        current_project = project_manager.GetCurrentProject()
        if current_project:
            project_name = current_project.GetName()
            print(f"   ✅ 当前项目: {project_name}")
        else:
            print("   ℹ️  没有打开的项目")
    except Exception as e:
        print(f"   ⚠️  检查失败: {e}")
    
    print()
    
    # 6. 测试创建项目
    print("🆕 测试 6: 创建测试项目")
    try:
        test_project_name = f"AutoCut_Test_{int(time.time())}"
        test_project = project_manager.CreateProject(test_project_name)
        
        if test_project:
            print(f"   ✅ 项目创建成功: {test_project_name}")
            
            # 清理测试项目
            print("   🧹 清理测试项目...")
            project_manager.DeleteProject(test_project_name)
            print("   ✅ 测试项目已删除")
        else:
            print("   ❌ 项目创建失败")
            return False
    except Exception as e:
        print(f"   ❌ 测试失败: {e}")
        return False
    
    print()
    print("=" * 60)
    print("🎉 所有测试通过！")
    print("=" * 60)
    print()
    print("✅ DaVinci Resolve API 工作正常")
    print("✅ 可以启动后端服务器: python resolve_api_server.py")
    print()
    
    return True

if __name__ == '__main__':
    success = test_resolve_connection()
    sys.exit(0 if success else 1)
