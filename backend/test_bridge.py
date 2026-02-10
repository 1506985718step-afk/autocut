#!/usr/bin/env python3
"""
测试 Resolve Bridge 功能
"""

import resolve_bridge
import time
import os

def test_create_project_script():
    """测试创建项目脚本"""
    print("=" * 60)
    print("测试 1: 创建项目脚本")
    print("=" * 60)
    
    script_info = resolve_bridge.create_project_script(
        "Test_Project",
        "24",
        "1920",
        "1080"
    )
    
    print(f"✅ 脚本已创建:")
    print(f"   名称: {script_info['script_name']}")
    print(f"   路径: {script_info['script_path']}")
    print(f"   结果文件: {script_info['result_file']}")
    
    # 检查脚本文件是否存在
    if os.path.exists(script_info['script_path']):
        print(f"✅ 脚本文件已生成")
        
        # 读取脚本内容
        with open(script_info['script_path'], 'r', encoding='utf-8') as f:
            content = f.read()
        
        print(f"\n📄 脚本内容预览（前 500 字符）:")
        print("-" * 60)
        print(content[:500])
        print("-" * 60)
    else:
        print(f"❌ 脚本文件未生成")
    
    print(f"\n💡 请在 DaVinci Resolve 中执行:")
    print(f"   Workspace > Scripts > {script_info['script_name']}")
    print(f"\n⏳ 等待 30 秒以便手动执行脚本...")
    
    # 等待结果
    result = resolve_bridge.wait_for_result(script_info['result_file'], timeout=30)
    
    if result:
        print(f"\n✅ 收到执行结果:")
        print(f"   成功: {result.get('success')}")
        if result.get('success'):
            print(f"   数据: {result.get('data')}")
        else:
            print(f"   错误: {result.get('error')}")
    else:
        print(f"\n⚠️ 未收到执行结果（超时）")
        print(f"   这是正常的，因为需要手动在 Resolve 中执行脚本")
    
    return script_info

def test_import_media_script():
    """测试导入素材脚本"""
    print("\n" + "=" * 60)
    print("测试 2: 导入素材脚本")
    print("=" * 60)
    
    # 使用一个示例路径
    test_path = r"D:\Videos\TestFootage"
    
    script_info = resolve_bridge.import_media_script(test_path)
    
    print(f"✅ 脚本已创建:")
    print(f"   名称: {script_info['script_name']}")
    print(f"   路径: {script_info['script_path']}")
    print(f"   结果文件: {script_info['result_file']}")
    
    if os.path.exists(script_info['script_path']):
        print(f"✅ 脚本文件已生成")
    else:
        print(f"❌ 脚本文件未生成")
    
    return script_info

def test_create_timeline_script():
    """测试创建时间线脚本"""
    print("\n" + "=" * 60)
    print("测试 3: 创建时间线脚本")
    print("=" * 60)
    
    script_info = resolve_bridge.create_timeline_script("Test_Timeline")
    
    print(f"✅ 脚本已创建:")
    print(f"   名称: {script_info['script_name']}")
    print(f"   路径: {script_info['script_path']}")
    print(f"   结果文件: {script_info['result_file']}")
    
    if os.path.exists(script_info['script_path']):
        print(f"✅ 脚本文件已生成")
    else:
        print(f"❌ 脚本文件未生成")
    
    return script_info

def test_get_pending_scripts():
    """测试获取待执行脚本列表"""
    print("\n" + "=" * 60)
    print("测试 4: 获取待执行脚本列表")
    print("=" * 60)
    
    scripts = resolve_bridge.get_pending_scripts()
    
    print(f"📋 待执行脚本数量: {len(scripts)}")
    for script in scripts:
        print(f"   - {script}")
    
    return scripts

def main():
    print("\n🎬 DaVinci Resolve Bridge 功能测试")
    print("=" * 60)
    print(f"Fusion Scripts 目录: {resolve_bridge.FUSION_SCRIPTS_DIR}")
    print(f"结果文件目录: {resolve_bridge.RESULTS_DIR}")
    print("=" * 60)
    
    # 测试 1: 创建项目脚本
    test_create_project_script()
    
    # 测试 2: 导入素材脚本
    test_import_media_script()
    
    # 测试 3: 创建时间线脚本
    test_create_timeline_script()
    
    # 测试 4: 获取待执行脚本列表
    test_get_pending_scripts()
    
    print("\n" + "=" * 60)
    print("✅ 所有测试完成")
    print("=" * 60)
    print("\n💡 下一步:")
    print("1. 打开 DaVinci Resolve")
    print("2. 在 Resolve 中执行: Workspace > Scripts > AutoCut_*")
    print("3. 查看脚本执行结果")
    print("=" * 60)

if __name__ == "__main__":
    main()
