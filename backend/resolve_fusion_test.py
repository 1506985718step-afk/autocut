#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
DaVinci Resolve Fusion 脚本测试
放置在 Fusion Scripts 目录后，在 Resolve 中通过菜单执行
"""

def main():
    import DaVinciResolveScript as dvr
    import time
    
    print("=" * 60)
    print("🎬 AutoCut AI 导演 - Resolve 集成测试")
    print("=" * 60)
    
    # 1. 连接
    print("\n[1/5] 连接到 Resolve...")
    resolve = dvr.scriptapp("Resolve")
    if not resolve:
        print("❌ 连接失败")
        return
    
    version = resolve.GetVersionString()
    print(f"✅ 连接成功 - 版本: {version}")
    
    # 2. 获取 Project Manager
    print("\n[2/5] 获取 Project Manager...")
    pm = resolve.GetProjectManager()
    print("✅ Project Manager 获取成功")
    
    # 3. 创建项目
    project_name = f"AutoCut_Test_{int(time.time())}"
    print(f"\n[3/5] 创建项目: {project_name}")
    project = pm.CreateProject(project_name)
    
    if not project:
        print("❌ 项目创建失败")
        return
    
    print(f"✅ 项目创建成功: {project.GetName()}")
    
    # 4. 配置参数
    print("\n[4/5] 配置项目参数...")
    project.SetSetting("timelineFrameRate", "24")
    project.SetSetting("timelineResolutionWidth", "1920")
    project.SetSetting("timelineResolutionHeight", "1080")
    print("✅ 参数配置完成")
    print("   - 帧率: 24 fps")
    print("   - 分辨率: 1920x1080")
    
    # 5. 验证
    print("\n[5/5] 验证项目...")
    current = pm.GetCurrentProject()
    if current:
        print(f"✅ 当前项目: {current.GetName()}")
    
    print("\n" + "=" * 60)
    print("🎉 测试完成！")
    print("=" * 60)
    print(f"\n请在 DaVinci Resolve 中查看项目: {project_name}")

if __name__ == "__main__":
    main()
