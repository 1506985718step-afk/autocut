#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
DaVinci Resolve - 导入素材脚本
"""

import sys
import json
import os

def import_media(media_path):
    """导入素材到 MediaPool"""
    try:
        import DaVinciResolveScript as dvr_script
        
        resolve = dvr_script.scriptapp("Resolve")
        if not resolve:
            return {"success": False, "error": "无法连接到 Resolve"}
        
        project_manager = resolve.GetProjectManager()
        current_project = project_manager.GetCurrentProject()
        
        if not current_project:
            return {"success": False, "error": "没有打开的项目"}
        
        media_pool = current_project.GetMediaPool()
        root_folder = media_pool.GetRootFolder()
        
        # 导入媒体
        if os.path.isdir(media_path):
            clips = media_pool.ImportMedia([media_path])
        else:
            clips = media_pool.ImportMedia([media_path])
        
        if not clips:
            return {"success": False, "error": "导入失败"}
        
        # 获取素材信息
        assets = []
        for clip in clips:
            try:
                asset_info = {
                    "id": clip.GetName(),
                    "filename": clip.GetName(),
                    "duration": clip.GetClipProperty("Duration") or "00:00:00",
                    "path": clip.GetClipProperty("File Path")
                }
                assets.append(asset_info)
            except:
                continue
        
        return {"success": True, "assets": assets}
        
    except Exception as e:
        return {"success": False, "error": str(e)}

if __name__ == "__main__":
    if len(sys.argv) > 1:
        media_path = sys.argv[1]
    else:
        media_path = "."
    
    result = import_media(media_path)
    print(json.dumps(result, ensure_ascii=False))
