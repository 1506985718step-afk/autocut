#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
DaVinci Resolve - 创建项目脚本
此脚本由 Resolve 的 Python 环境执行
"""

import sys
import json

def create_project(project_name, fps, width, height):
    """创建 DaVinci Resolve 项目"""
    try:
        import DaVinciResolveScript as dvr_script
        
        # 连接到 Resolve
        resolve = dvr_script.scriptapp("Resolve")
        if not resolve:
            return {"success": False, "error": "无法连接到 Resolve"}
        
        # 获取 Project Manager
        project_manager = resolve.GetProjectManager()
        
        # 创建项目
        project = project_manager.CreateProject(project_name)
        if not project:
            return {"success": False, "error": "创建项目失败"}
        
        # 设置项目参数
        project.SetSetting('timelineFrameRate', str(fps))
        project.SetSetting('timelineResolutionWidth', str(width))
        project.SetSetting('timelineResolutionHeight', str(height))
        
        return {
            "success": True,
            "projectId": project_name,
            "projectName": project.GetName()
        }
        
    except Exception as e:
        return {"success": False, "error": str(e)}

if __name__ == "__main__":
    # 从命令行参数读取配置
    if len(sys.argv) > 1:
        config = json.loads(sys.argv[1])
    else:
        config = {
            "name": "AutoCut_Project",
            "fps": 24,
            "width": 1920,
            "height": 1080
        }
    
    result = create_project(
        config.get("name", "AutoCut_Project"),
        config.get("fps", 24),
        config.get("width", 1920),
        config.get("height", 1080)
    )
    
    # 输出 JSON 结果
    print(json.dumps(result, ensure_ascii=False))
