#!/usr/bin/env python3
"""
DaVinci Resolve API Server
提供 HTTP API 接口与 DaVinci Resolve 通信
使用 Fusion Scripts 桥接方案
"""

import os
import sys
import time
import subprocess
import platform
import json
from pathlib import Path
from flask import Flask, request, jsonify
from flask_cors import CORS

# 导入桥接服务
import resolve_bridge

# 导入直接 API 适配器 (暂时禁用以测试桥接模式)
# try:
#     from resolve_adapter import ResolveAdapter
#     resolve_adapter = ResolveAdapter()
#     HAS_DIRECT_API = True
# except Exception as e:
#     print(f"⚠️ 无法导入 resolve_adapter: {e}")
#     resolve_adapter = None
#     HAS_DIRECT_API = False

# 强制使用桥接模式进行测试
resolve_adapter = None
HAS_DIRECT_API = False
print("⚠️ 直接 API 已禁用,使用桥接模式")

# 导入配置
try:
    from config import CUSTOM_RESOLVE_PATH, SERVER_HOST, SERVER_PORT, DEBUG_MODE
except ImportError:
    # 如果没有配置文件，使用默认值
    CUSTOM_RESOLVE_PATH = None
    SERVER_HOST = '0.0.0.0'
    SERVER_PORT = 9000
    DEBUG_MODE = False

app = Flask(__name__)
CORS(app)

# 全局变量
current_project_name = None
use_direct_api = False  # 是否使用直接 API 模式

def get_resolve_path():
    """获取 DaVinci Resolve 可执行文件路径"""
    # 首先检查自定义路径
    if CUSTOM_RESOLVE_PATH and os.path.exists(CUSTOM_RESOLVE_PATH):
        return CUSTOM_RESOLVE_PATH
    
    system = platform.system()
    
    if system == "Windows":
        # Windows 路径（按优先级检查）
        paths = [
            r"D:\DaVinciResolve\Resolve.exe",  # 常见自定义路径
            r"C:\Program Files\Blackmagic Design\DaVinci Resolve\Resolve.exe",
            r"C:\Program Files (x86)\Blackmagic Design\DaVinci Resolve\Resolve.exe",
        ]
    elif system == "Darwin":  # macOS
        paths = [
            "/Applications/DaVinci Resolve/DaVinci Resolve.app",
        ]
    else:  # Linux
        paths = [
            "/opt/resolve/bin/resolve",
        ]
    
    for path in paths:
        if os.path.exists(path):
            return path
    
    return None

def launch_resolve():
    """启动 DaVinci Resolve"""
    resolve_path = get_resolve_path()
    
    if not resolve_path:
        print("❌ 未找到 DaVinci Resolve 安装路径")
        return False
    
    try:
        print(f"🚀 正在启动 DaVinci Resolve: {resolve_path}")
        
        if platform.system() == "Windows":
            subprocess.Popen([resolve_path], shell=True)
        elif platform.system() == "Darwin":
            subprocess.Popen(["open", resolve_path])
        else:
            subprocess.Popen([resolve_path])
        
        print("⏳ 等待 DaVinci Resolve 启动...")
        time.sleep(10)  # 等待 Resolve 启动
        
        return True
    except Exception as e:
        print(f"❌ 启动 DaVinci Resolve 失败: {e}")
        return False

def check_resolve_running():
    """检查 DaVinci Resolve 是否正在运行"""
    system = platform.system()
    
    try:
        if system == "Windows":
            result = subprocess.run(
                ['tasklist', '/FI', 'IMAGENAME eq Resolve.exe'],
                capture_output=True,
                text=True
            )
            return 'Resolve.exe' in result.stdout
        elif system == "Darwin":  # macOS
            result = subprocess.run(
                ['pgrep', '-x', 'Resolve'],
                capture_output=True
            )
            return result.returncode == 0
        else:  # Linux
            result = subprocess.run(
                ['pgrep', '-x', 'resolve'],
                capture_output=True
            )
            return result.returncode == 0
    except:
        return False

@app.route('/api/status', methods=['GET'])
def get_status():
    """检查 Resolve 连接状态"""
    global current_project_name
    
    # 检查 Resolve 是否运行
    is_running = check_resolve_running()
    
    if is_running:
        # 检查是否有待执行的脚本
        pending_scripts = resolve_bridge.get_pending_scripts()
        
        return jsonify({
            'connected': True,
            'version': '18.x',  # 无法从外部获取版本
            'currentProject': current_project_name,
            'pendingScripts': pending_scripts,
            'message': '请在 Resolve 中执行脚本: Workspace > Scripts > AutoCut_*'
        })
    else:
        return jsonify({
            'connected': False,
            'error': 'DaVinci Resolve 未运行'
        }), 503

def init_direct_api():
    """初始化直接 API 连接"""
    global use_direct_api
    
    if not HAS_DIRECT_API or not resolve_adapter:
        print("⚠️ 直接 API 适配器不可用,使用桥接模式")
        use_direct_api = False
        return False
    
    print("\n" + "=" * 60)
    print("🔗 尝试连接到 DaVinci Resolve (直接 API 模式)...")
    print("=" * 60)
    
    if resolve_adapter.connect():
        use_direct_api = True
        print("✅ 使用直接 API 模式 - 完全自动化")
        print("=" * 60 + "\n")
        return True
    else:
        use_direct_api = False
        print("⚠️ 直接 API 连接失败,使用桥接模式 (需要手动执行脚本)")
        print("=" * 60 + "\n")
        return False

@app.route('/api/resolve/launch', methods=['POST'])
def launch_resolve_endpoint():
    """启动 DaVinci Resolve"""
    try:
        print("🚀 收到启动 DaVinci Resolve 的请求...")
        
        # 检查是否已经运行
        if check_resolve_running():
            print("✅ DaVinci Resolve 已经在运行")
            return jsonify({
                'success': True,
                'message': 'DaVinci Resolve 已经在运行',
                'alreadyRunning': True
            })
        
        # 启动 Resolve
        if launch_resolve():
            print("⏳ 等待 DaVinci Resolve 启动...")
            time.sleep(10)  # 等待启动
            
            # 检查是否成功启动
            if check_resolve_running():
                print("✅ DaVinci Resolve 启动成功")
                return jsonify({
                    'success': True,
                    'message': 'DaVinci Resolve 已启动',
                    'alreadyRunning': False
                })
            else:
                print("⚠️ Resolve 启动失败")
                return jsonify({
                    'success': False,
                    'error': 'Resolve 启动失败'
                }), 500
        else:
            print("❌ 启动 DaVinci Resolve 失败")
            return jsonify({
                'success': False,
                'error': '启动失败，请检查安装路径'
            }), 500
            
    except Exception as e:
        print(f"❌ 启动过程出错: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/project/create', methods=['POST'])
def create_project():
    """创建新项目"""
    global current_project_name, use_direct_api
    
    data = request.json
    name = data.get('name', f'AutoCut_Project_{int(time.time())}')
    fps = data.get('fps', 24)
    resolution = data.get('resolution', '1920x1080')
    orientation = data.get('orientation', 'landscape')
    
    try:
        # 解析分辨率
        width, height = resolution.split('x')
        if orientation == 'portrait':
            width, height = height, width
        
        # 使用直接 API 模式
        if use_direct_api and resolve_adapter:
            print(f"📝 正在创建项目 (直接 API 模式): {name}")
            result = resolve_adapter.create_project(
                name, 
                int(fps), 
                int(width), 
                int(height)
            )
            current_project_name = name
            
            return jsonify({
                'success': True,
                'projectId': result['projectId'],
                'projectName': result['projectName'],
                'message': '项目创建成功',
                'mode': 'direct'  # 标识使用直接模式
            })
        
        # 回退到桥接模式
        else:
            print(f"📝 正在创建项目脚本 (桥接模式): {name}")
            script_info = resolve_bridge.create_project_script(
                name, 
                str(fps), 
                str(width), 
                str(height)
            )
            
            current_project_name = name
            
            print(f"📍 脚本路径: {script_info['script_path']}")
            print(f"💡 请在 Resolve 中执行: Workspace > Scripts > {script_info['script_name']}")
            
            return jsonify({
                'success': False,  # 桥接模式需要手动执行
                'projectId': name,
                'scriptName': script_info['script_name'],
                'scriptPath': script_info['script_path'],
                'resultFile': script_info['result_file'],
                'message': f'请在 DaVinci Resolve 中执行脚本: Workspace > Scripts > {script_info["script_name"]}',
                'mode': 'bridge'  # 标识使用桥接模式
            })
            
    except Exception as e:
        print(f"❌ 创建项目失败: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.route('/api/media/import', methods=['POST'])
def import_media():
    """导入素材"""
    global current_project_name, use_direct_api
    
    if not current_project_name:
        return jsonify({'error': '没有打开的项目'}), 400
    
    data = request.json
    path = data.get('path')
    
    if not path:
        return jsonify({'error': '未提供路径'}), 400
    
    try:
        # 使用直接 API 模式
        if use_direct_api and resolve_adapter:
            print(f"📂 正在导入素材 (直接 API 模式): {path}")
            result = resolve_adapter.import_media(path)
            
            return jsonify({
                'success': True,
                'assets': result['assets'],
                'count': result['count'],
                'message': f'成功导入 {result["count"]} 个素材',
                'mode': 'direct'  # 标识使用直接模式
            })
        
        # 回退到桥接模式
        else:
            print(f"📂 正在创建导入素材脚本 (桥接模式): {path}")
            script_info = resolve_bridge.import_media_script(path)
            
            print(f"📍 脚本路径: {script_info['script_path']}")
            print(f"💡 请在 Resolve 中执行: Workspace > Scripts > {script_info['script_name']}")
            
            return jsonify({
                'success': False,  # 桥接模式需要手动执行
                'scriptName': script_info['script_name'],
                'scriptPath': script_info['script_path'],
                'resultFile': script_info['result_file'],
                'message': f'请在 DaVinci Resolve 中执行脚本: Workspace > Scripts > {script_info["script_name"]}',
                'mode': 'bridge'  # 标识使用桥接模式
            })
        
    except Exception as e:
        print(f"❌ 导入素材失败: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.route('/api/timeline/execute', methods=['POST'])
def execute_dsl():
    """执行剪辑 DSL"""
    global current_project_name
    
    if not current_project_name:
        return jsonify({'error': '没有打开的项目'}), 400
    
    data = request.json
    dsl = data.get('dsl')
    
    if not dsl:
        return jsonify({'error': '未提供 DSL'}), 400
    
    try:
        timeline_name = dsl.get('title', 'AutoCut_Timeline')
        
        # 创建时间线脚本
        script_info = resolve_bridge.create_timeline_script(timeline_name)
        
        print(f"📝 已创建时间线脚本: {script_info['script_name']}")
        print(f"📍 脚本路径: {script_info['script_path']}")
        print(f"💡 请在 Resolve 中执行: Workspace > Scripts > {script_info['script_name']}")
        
        return jsonify({
            'success': True,
            'timelineId': timeline_name,
            'scriptName': script_info['script_name'],
            'scriptPath': script_info['script_path'],
            'resultFile': script_info['result_file'],
            'message': f'请在 DaVinci Resolve 中执行脚本: Workspace > Scripts > {script_info["script_name"]}'
        })
        
    except Exception as e:
        print(f"❌ 创建时间线脚本失败: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/render/start', methods=['POST'])
def start_render():
    """开始渲染"""
    global current_project_name
    
    if not current_project_name:
        return jsonify({'error': '没有打开的项目'}), 400
    
    data = request.json
    output_path = data.get('outputPath', os.path.expanduser('~/Desktop'))
    
    try:
        # 注意：渲染功能需要在 Resolve 中手动操作
        # 这里只返回提示信息
        print(f"💡 请在 DaVinci Resolve 中手动渲染")
        
        return jsonify({
            'success': True,
            'message': '请在 DaVinci Resolve 中手动渲染: Deliver > Add to Render Queue > Start Render',
            'outputPath': output_path
        })
        
    except Exception as e:
        print(f"❌ 渲染失败: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/render/progress/<job_id>', methods=['GET'])
def get_render_progress(job_id):
    """获取渲染进度"""
    # 注意：无法从外部获取渲染进度
    return jsonify({
        'progress': 0,
        'status': 'unknown',
        'message': '请在 DaVinci Resolve 中查看渲染进度'
    })

@app.route('/api/health', methods=['GET'])
def health_check():
    """健康检查"""
    return jsonify({
        'status': 'ok',
        'service': 'DaVinci Resolve API Server',
        'version': '1.0.0'
    })

@app.route('/api/script/result/<path:result_file>', methods=['GET'])
def get_script_result(result_file):
    """获取脚本执行结果"""
    try:
        # 等待结果文件
        result = resolve_bridge.wait_for_result(result_file, timeout=30)
        
        if result:
            if result.get('success'):
                return jsonify(result)
            else:
                return jsonify({
                    'error': result.get('error', '脚本执行失败'),
                    'traceback': result.get('traceback')
                }), 500
        else:
            return jsonify({
                'error': '等待脚本执行超时，请确保在 Resolve 中执行了脚本'
            }), 408
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("=" * 60)
    print("🎬 DaVinci Resolve API Server (Bridge Mode)")
    print("\n" + "=" * 60)
    print("🚀 AutoCut AI Director - DaVinci Resolve API Server")
    print("=" * 60)
    print(f"📡 Server: http://{SERVER_HOST}:{SERVER_PORT}")
    print(f"🐛 Debug Mode: {DEBUG_MODE}")
    print("=" * 60)
    
    # 尝试初始化直接 API 连接
    init_direct_api()
    
    print("\n💡 提示:")
    if use_direct_api:
        print("   ✅ 已启用直接 API 模式 - 完全自动化")
        print("   项目和素材将自动创建,无需手动操作")
    else:
        print("   ⚠️ 使用桥接模式 - 需要手动执行脚本")
        print("   请在 DaVinci Resolve 中执行生成的脚本")
    print("\n" + "=" * 60 + "\n")
    
    app.run(
        host=SERVER_HOST,
        port=SERVER_PORT,
        debug=DEBUG_MODE
    )
