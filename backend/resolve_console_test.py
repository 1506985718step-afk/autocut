"""
在 DaVinci Resolve Console 中运行此脚本
Workspace > Console > 粘贴并运行
"""

import DaVinciResolveScript as dvr
import time

print("=" * 60)
print("🧪 DaVinci Resolve 集成测试")
print("=" * 60)

# 1. 连接到 Resolve
print("\n[1/5] 连接到 Resolve...")
resolve = dvr.scriptapp("Resolve")
if not resolve:
    print("❌ 连接失败")
    exit()
print("✅ 连接成功")

# 2. 获取版本信息
version = resolve.GetVersionString()
print(f"📌 Resolve 版本: {version}")

# 3. 获取 Project Manager
print("\n[2/5] 获取 Project Manager...")
pm = resolve.GetProjectManager()
print("✅ Project Manager 获取成功")

# 4. 创建新项目
project_name = f"AutoCut_Test_{int(time.time())}"
print(f"\n[3/5] 创建项目: {project_name}")
project = pm.CreateProject(project_name)

if not project:
    print("❌ 创建项目失败")
    exit()
print(f"✅ 项目创建成功: {project.GetName()}")

# 5. 配置项目参数
print("\n[4/5] 配置项目参数...")
project.SetSetting("timelineFrameRate", "24")
project.SetSetting("timelineResolutionWidth", "1920")
project.SetSetting("timelineResolutionHeight", "1080")
print("✅ 参数配置完成")
print("   - 帧率: 24 fps")
print("   - 分辨率: 1920x1080")

# 6. 验证当前项目
print("\n[5/5] 验证项目...")
current = pm.GetCurrentProject()
if current:
    print(f"✅ 当前项目: {current.GetName()}")
else:
    print("⚠️ 无法获取当前项目")

print("\n" + "=" * 60)
print("🎉 测试完成！")
print("=" * 60)
print("\n请在 DaVinci Resolve 中查看新创建的项目")
