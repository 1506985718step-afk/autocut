#!/usr/bin/env python3
"""
DaVinci Resolve Direct API Adapter
直接调用 DaVinciResolveScript API 实现自动化
"""

import sys
import os
import platform

class ResolveAdapter:
    """DaVinci Resolve 直接 API 适配器"""
    
    def __init__(self):
        self.resolve = None
        self.project_manager = None
        self._setup_api_paths()
    
    def _setup_api_paths(self):
        """配置 Resolve API 路径"""
        system = platform.system()
        
        if system == "Windows":
            # Windows API 路径
            api_path = r"C:\ProgramData\Blackmagic Design\DaVinci Resolve\Support\Developer\Scripting\Modules"
            
            # 尝试多个可能的 DLL 路径
            dll_paths = [
                r"D:\DaVinciResolve\fusionscript.dll",
                r"C:\Program Files\Blackmagic Design\DaVinci Resolve\fusionscript.dll",
                r"C:\Program Files (x86)\Blackmagic Design\DaVinci Resolve\fusionscript.dll",
            ]
            
            # 找到第一个存在的 DLL
            dll_path = None
            for path in dll_paths:
                if os.path.exists(path):
                    dll_path = path
                    break
            
            if not dll_path:
                print("⚠️ 警告: 未找到 fusionscript.dll")
                dll_path = dll_paths[0]  # 使用默认路径
            
            os.environ["RESOLVE_SCRIPT_API"] = api_path
            os.environ["RESOLVE_SCRIPT_LIB"] = dll_path
            
            if api_path not in sys.path:
                sys.path.append(api_path)
            
            print(f"📍 API 路径: {api_path}")
            print(f"📍 DLL 路径: {dll_path}")
            
        elif system == "Darwin":  # macOS
            api_path = "/Library/Application Support/Blackmagic Design/DaVinci Resolve/Developer/Scripting/Modules"
            if api_path not in sys.path:
                sys.path.append(api_path)
        
        elif system == "Linux":
            api_path = "/opt/resolve/Developer/Scripting/Modules"
            if api_path not in sys.path:
                sys.path.append(api_path)
    
    def connect(self, timeout=5):
        """
        连接到 DaVinci Resolve
        
        Args:
            timeout: 连接超时时间(秒)
        
        Returns:
            bool: 连接是否成功
        """
        import signal
        
        def timeout_handler(signum, frame):
            raise TimeoutError("连接超时")
        
        try:
            # 设置超时
            if platform.system() == "Windows":
                # Windows 不支持 signal.alarm,使用简单的尝试
                import DaVinciResolveScript as dvr_script
                self.resolve = dvr_script.scriptapp("Resolve")
            else:
                signal.signal(signal.SIGALRM, timeout_handler)
                signal.alarm(timeout)
                import DaVinciResolveScript as dvr_script
                self.resolve = dvr_script.scriptapp("Resolve")
                signal.alarm(0)  # 取消超时
            
            if not self.resolve:
                print("❌ 无法连接到 Resolve")
                print("请确保:")
                print("1. DaVinci Resolve 正在运行")
                print("2. External scripting 已启用 (Preferences → System → General)")
                return False
            
            self.project_manager = self.resolve.GetProjectManager()
            
            # 获取版本信息
            try:
                version = self.resolve.GetVersionString()
                print(f"✅ 已连接到 DaVinci Resolve {version}")
            except:
                print("✅ 已连接到 DaVinci Resolve")
            
            return True
            
        except (ImportError, TimeoutError) as e:
            if isinstance(e, TimeoutError):
                print(f"⏱️ 连接超时({timeout}秒)")
            else:
                print(f"❌ 导入 DaVinciResolveScript 失败: {e}")
            print("将使用桥接模式")
            return False
        except Exception as e:
            print(f"❌ 连接失败: {e}")
            return False
    
    def create_project(self, name, fps, width, height):
        """
        创建新项目
        
        Args:
            name: 项目名称
            fps: 帧率
            width: 分辨率宽度
            height: 分辨率高度
        
        Returns:
            dict: 包含项目信息的字典
        """
        if not self.project_manager:
            raise Exception("未连接到 Resolve,请先调用 connect()")
        
        print(f"📝 正在创建项目: {name}")
        
        # 创建项目
        project = self.project_manager.CreateProject(name)
        
        if not project:
            raise Exception("创建项目失败")
        
        print(f"✅ 项目创建成功: {name}")
        
        # 配置项目设置
        try:
            project.SetSetting('timelineFrameRate', str(fps))
            project.SetSetting('timelineResolutionWidth', str(width))
            project.SetSetting('timelineResolutionHeight', str(height))
            print(f"⚙️ 项目配置: {width}x{height} @ {fps}fps")
        except Exception as e:
            print(f"⚠️ 配置项目设置时出错: {e}")
        
        return {
            "success": True,
            "projectId": name,
            "projectName": project.GetName()
        }
    
    def import_media(self, media_path):
        """
        导入素材到当前项目
        
        Args:
            media_path: 素材文件或文件夹路径
        
        Returns:
            dict: 包含导入素材信息的字典
        """
        if not self.project_manager:
            raise Exception("未连接到 Resolve,请先调用 connect()")
        
        # 获取当前项目
        project = self.project_manager.GetCurrentProject()
        
        if not project:
            raise Exception("没有打开的项目,请先创建项目")
        
        print(f"📂 正在导入素材: {media_path}")
        
        # 获取 Media Pool
        media_pool = project.GetMediaPool()
        
        # 导入素材
        clips = media_pool.ImportMedia([media_path])
        
        assets = []
        
        if clips:
            print(f"✅ 成功导入 {len(clips)} 个素材")
            
            for clip in clips:
                try:
                    asset_info = {
                        "id": clip.GetName(),
                        "filename": clip.GetName(),
                        "duration": clip.GetClipProperty("Duration") or "00:00:00"
                    }
                    assets.append(asset_info)
                except Exception as e:
                    print(f"⚠️ 获取素材信息时出错: {e}")
        else:
            print("⚠️ 未导入任何素材")
        
        return {
            "success": True,
            "assets": assets,
            "count": len(assets)
        }
    
    def get_current_project(self):
        """
        获取当前项目信息
        
        Returns:
            dict: 项目信息
        """
        if not self.project_manager:
            return None
        
        project = self.project_manager.GetCurrentProject()
        
        if project:
            return {
                "name": project.GetName(),
                "fps": project.GetSetting('timelineFrameRate'),
                "width": project.GetSetting('timelineResolutionWidth'),
                "height": project.GetSetting('timelineResolutionHeight')
            }
        
        return None


# 测试代码
if __name__ == "__main__":
    print("=" * 60)
    print("🧪 测试 DaVinci Resolve Direct API Adapter")
    print("=" * 60)
    
    adapter = ResolveAdapter()
    
    if adapter.connect():
        print("\n✅ 连接成功!")
        
        # 测试获取当前项目
        current = adapter.get_current_project()
        if current:
            print(f"\n当前项目: {current['name']}")
        else:
            print("\n当前没有打开的项目")
    else:
        print("\n❌ 连接失败")
        print("请确保 DaVinci Resolve 正在运行并启用了 External scripting")
