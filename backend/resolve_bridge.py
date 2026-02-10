"""
DaVinci Resolve Bridge Service
通过 Fusion Scripts 目录桥接前端和 Resolve
"""

import os
import json
import time
from pathlib import Path

# Fusion Scripts 目录
FUSION_SCRIPTS_DIR = os.path.join(
    os.environ.get('APPDATA', ''),
    'Blackmagic Design',
    'DaVinci Resolve',
    'Support',
    'Fusion',
    'Scripts'
)

# 结果文件目录
RESULTS_DIR = os.path.join(os.path.dirname(__file__), 'resolve_results')

# 确保目录存在
os.makedirs(FUSION_SCRIPTS_DIR, exist_ok=True)
os.makedirs(RESULTS_DIR, exist_ok=True)


def create_script(script_name, script_content, result_file):
    """
    创建 Resolve 脚本
    
    Args:
        script_name: 脚本名称
        script_content: 脚本内容（Python 代码）
        result_file: 结果文件路径
    
    Returns:
        脚本文件路径
    """
    # 给脚本内容添加正确的缩进（8个空格，在 try 块内）
    indented_content = '\n'.join('        ' + line if line.strip() else '' 
                                  for line in script_content.strip().split('\n'))
    
    # 包装脚本，添加结果写入逻辑
    wrapped_script = f'''#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
AutoCut AI Director - Auto-generated Script
Execute this in DaVinci Resolve: Workspace > Scripts > {script_name}
"""

import json
import traceback

def main():
    result = {{"success": False, "error": None, "data": None}}
    
    try:
        import DaVinciResolveScript as dvr
        
        # User script starts here
{indented_content}
        
        result["success"] = True
        result["data"] = locals().get("result_data", {{}})
        
    except Exception as e:
        result["error"] = str(e)
        result["traceback"] = traceback.format_exc()
    
    # Write result to file
    with open(r"{result_file}", "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    
    print("Script executed. Result written to: {result_file}")

if __name__ == "__main__":
    main()
'''
    
    # 写入脚本文件
    script_path = os.path.join(FUSION_SCRIPTS_DIR, f"{script_name}.py")
    with open(script_path, 'w', encoding='utf-8') as f:
        f.write(wrapped_script)
    
    return script_path


def create_project_script(project_name, fps, width, height):
    """创建项目的脚本"""
    
    result_file = os.path.join(RESULTS_DIR, "create_project.json")
    
    script_content = f'''
resolve = dvr.scriptapp("Resolve")
pm = resolve.GetProjectManager()

# Create project
project = pm.CreateProject("{project_name}")

if project:
    # Configure settings
    project.SetSetting("timelineFrameRate", "{fps}")
    project.SetSetting("timelineResolutionWidth", "{width}")
    project.SetSetting("timelineResolutionHeight", "{height}")
    
    result_data = {{
        "projectId": "{project_name}",
        "projectName": project.GetName()
    }}
else:
    raise Exception("Failed to create project")
'''
    
    script_path = create_script("AutoCut_CreateProject", script_content, result_file)
    
    return {
        "script_path": script_path,
        "result_file": result_file,
        "script_name": "AutoCut_CreateProject"
    }


def create_timeline_script(timeline_name):
    """创建时间线的脚本"""
    
    result_file = os.path.join(RESULTS_DIR, "create_timeline.json")
    
    script_content = f'''
resolve = dvr.scriptapp("Resolve")
pm = resolve.GetProjectManager()
project = pm.GetCurrentProject()

if not project:
    raise Exception("No project is open")

# Get media pool
media_pool = project.GetMediaPool()

# Create timeline
timeline = media_pool.CreateEmptyTimeline("{timeline_name}")

if timeline:
    project.SetCurrentTimeline(timeline)
    
    result_data = {{
        "timelineId": "{timeline_name}",
        "timelineName": timeline.GetName()
    }}
else:
    raise Exception("Failed to create timeline")
'''
    
    script_path = create_script("AutoCut_CreateTimeline", script_content, result_file)
    
    return {
        "script_path": script_path,
        "result_file": result_file,
        "script_name": "AutoCut_CreateTimeline"
    }


def import_media_script(media_path):
    """导入素材的脚本"""
    
    result_file = os.path.join(RESULTS_DIR, "import_media.json")
    
    # 转义路径中的反斜杠
    media_path_escaped = media_path.replace('\\', '\\\\')
    
    script_content = f'''
resolve = dvr.scriptapp("Resolve")
pm = resolve.GetProjectManager()
project = pm.GetCurrentProject()

if not project:
    raise Exception("No project is open")

# Get media pool
media_pool = project.GetMediaPool()
root_folder = media_pool.GetRootFolder()

# Import media
clips = media_pool.ImportMedia([r"{media_path_escaped}"])

if clips:
    assets = []
    for clip in clips:
        try:
            asset_info = {{
                "id": clip.GetName(),
                "filename": clip.GetName(),
                "duration": clip.GetClipProperty("Duration") or "00:00:00"
            }}
            assets.append(asset_info)
        except:
            pass
    
    result_data = {{
        "assets": assets,
        "count": len(assets)
    }}
else:
    result_data = {{
        "assets": [],
        "count": 0
    }}
'''
    
    script_path = create_script("AutoCut_ImportMedia", script_content, result_file)
    
    return {
        "script_path": script_path,
        "result_file": result_file,
        "script_name": "AutoCut_ImportMedia"
    }


def wait_for_result(result_file, timeout=30):
    """
    等待结果文件生成
    
    Args:
        result_file: 结果文件路径
        timeout: 超时时间（秒）
    
    Returns:
        结果数据或 None
    """
    start_time = time.time()
    
    while time.time() - start_time < timeout:
        if os.path.exists(result_file):
            try:
                with open(result_file, 'r', encoding='utf-8') as f:
                    result = json.load(f)
                
                # 删除结果文件
                os.remove(result_file)
                
                return result
            except:
                pass
        
        time.sleep(0.5)
    
    return None


def get_pending_scripts():
    """获取待执行的脚本列表"""
    scripts = []
    
    if os.path.exists(FUSION_SCRIPTS_DIR):
        for file in os.listdir(FUSION_SCRIPTS_DIR):
            if file.startswith('AutoCut_') and file.endswith('.py'):
                scripts.append(file[:-3])  # 移除 .py 扩展名
    
    return scripts


if __name__ == "__main__":
    # 测试
    print("Fusion Scripts Directory:", FUSION_SCRIPTS_DIR)
    print("Results Directory:", RESULTS_DIR)
    
    # 创建测试脚本
    info = create_project_script("Test_Project", 24, 1920, 1080)
    print("\nScript created:")
    print("  Path:", info["script_path"])
    print("  Name:", info["script_name"])
    print("  Result file:", info["result_file"])
    print("\nPlease execute in Resolve: Workspace > Scripts >", info["script_name"])
