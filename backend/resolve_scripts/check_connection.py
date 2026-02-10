#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
DaVinci Resolve - 检查连接脚本
"""

import json

def check_connection():
    """检查 Resolve 连接"""
    try:
        import DaVinciResolveScript as dvr_script
        
        resolve = dvr_script.scriptapp("Resolve")
        if not resolve:
            return {"connected": False, "error": "无法连接"}
        
        version = resolve.GetVersionString()
        project_manager = resolve.GetProjectManager()
        current_project = project_manager.GetCurrentProject()
        
        return {
            "connected": True,
            "version": version,
            "currentProject": current_project.GetName() if current_project else None
        }
        
    except Exception as e:
        return {"connected": False, "error": str(e)}

if __name__ == "__main__":
    result = check_connection()
    print(json.dumps(result, ensure_ascii=False))
