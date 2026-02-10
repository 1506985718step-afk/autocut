# AutoCut AI 导演 - 后端集成指南

本文档说明如何实现和部署 AutoCut AI 导演所需的后端服务。

---

## 🏗️ 架构概览

AutoCut AI 导演需要以下后端服务：

1. **DaVinci Resolve API 服务器** (端口 9000)
2. **本地 AI 服务器** (端口 8000)
3. **文件系统服务** (端口 8000)
4. **视频预览服务** (端口 8000)

---

## 1. DaVinci Resolve API 服务器

### 技术栈
- Python 3.8+
- Flask/FastAPI
- DaVinci Resolve Python API

### 安装 DaVinci Resolve API

```bash
# 1. 确保 DaVinci Resolve Studio 已安装
# 2. 启用 Scripting API
# 在 DaVinci Resolve: Preferences > System > General > External scripting using

# 3. 安装 Python API
pip install DaVinciResolveScript
```

### 示例服务器实现 (Flask)

```python
# resolve_api_server.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import DaVinciResolveScript as dvr_script

app = Flask(__name__)
CORS(app)

resolve = dvr_script.scriptapp("Resolve")
project_manager = resolve.GetProjectManager()

@app.route('/api/status', methods=['GET'])
def get_status():
    """检查 Resolve 连接状态"""
    try:
        current_project = project_manager.GetCurrentProject()
        return jsonify({
            'connected': True,
            'version': resolve.GetVersion(),
            'currentProject': current_project.GetName() if current_project else None
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/project/create', methods=['POST'])
def create_project():
    """创建新项目"""
    data = request.json
    name = data.get('name')
    fps = data.get('fps', 24)
    resolution = data.get('resolution', '1920x1080')
    
    try:
        project = project_manager.CreateProject(name)
        if project:
            # 设置项目参数
            project.SetSetting('timelineFrameRate', str(fps))
            width, height = resolution.split('x')
            project.SetSetting('timelineResolutionWidth', width)
            project.SetSetting('timelineResolutionHeight', height)
            
            return jsonify({
                'success': True,
                'projectId': project.GetUniqueId()
            })
        else:
            return jsonify({'error': 'Failed to create project'}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/media/import', methods=['POST'])
def import_media():
    """导入素材"""
    data = request.json
    path = data.get('path')
    
    try:
        project = project_manager.GetCurrentProject()
        media_pool = project.GetMediaPool()
        root_folder = media_pool.GetRootFolder()
        
        # 导入文件夹中的所有媒体
        clips = media_pool.ImportMedia([path])
        
        # 获取导入的素材信息
        assets = []
        for clip in clips:
            assets.append({
                'id': clip.GetUniqueId(),
                'filename': clip.GetName(),
                'duration': clip.GetClipProperty('Duration'),
                'type': 'video' if clip.GetClipProperty('Type') == 'Video' else 'audio',
                'resolution': f"{clip.GetClipProperty('Resolution Width')}x{clip.GetClipProperty('Resolution Height')}",
                'path': clip.GetClipProperty('File Path')
            })
        
        return jsonify({'assets': assets})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/timeline/execute', methods=['POST'])
def execute_dsl():
    """执行剪辑 DSL"""
    data = request.json
    dsl = data.get('dsl')
    
    try:
        project = project_manager.GetCurrentProject()
        media_pool = project.GetMediaPool()
        
        # 创建新时间线
        timeline = media_pool.CreateEmptyTimeline(dsl['title'])
        
        # 添加片段到时间线
        for clip_data in dsl['sequence']:
            # 查找素材
            clip = find_clip_by_id(media_pool, clip_data['shotId'])
            if clip:
                # 添加到时间线
                media_pool.AppendToTimeline([{
                    'mediaPoolItem': clip,
                    'startFrame': 0,
                    'endFrame': int(clip_data['duration'] * 24)  # 假设 24fps
                }])
        
        return jsonify({
            'success': True,
            'timelineId': timeline.GetUniqueId()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/render/start', methods=['POST'])
def start_render():
    """开始渲染"""
    data = request.json
    timeline_id = data.get('timelineId')
    output_path = data.get('outputPath')
    format_type = data.get('format', 'mp4')
    codec = data.get('codec', 'h264')
    
    try:
        project = project_manager.GetCurrentProject()
        
        # 设置渲染参数
        project.SetRenderSettings({
            'TargetDir': output_path,
            'CustomName': 'AutoCut_Export',
            'ExportVideo': True,
            'ExportAudio': True,
            'FormatWidth': 1920,
            'FormatHeight': 1080,
            'FrameRate': 24.0,
            'VideoCodec': codec,
            'AudioCodec': 'aac'
        })
        
        # 添加到渲染队列
        project.AddRenderJob()
        
        # 开始渲染
        project.StartRendering()
        
        return jsonify({
            'jobId': f"job_{timeline_id}_{int(time.time())}"
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/render/progress/<job_id>', methods=['GET'])
def get_render_progress(job_id):
    """获取渲染进度"""
    try:
        project = project_manager.GetCurrentProject()
        status = project.GetRenderJobStatus(job_id)
        
        return jsonify({
            'progress': status.get('CompletionPercentage', 0),
            'status': status.get('JobStatus', 'unknown')
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def find_clip_by_id(media_pool, clip_id):
    """根据 ID 查找素材"""
    root_folder = media_pool.GetRootFolder()
    clips = root_folder.GetClipList()
    for clip in clips:
        if clip.GetName() == clip_id or clip.GetUniqueId() == clip_id:
            return clip
    return None

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=9000, debug=True)
```

### 运行服务器

```bash
python resolve_api_server.py
```

---

## 2. 本地 AI 服务器

### 技术栈
- Python 3.8+
- FastAPI
- PySceneDetect
- Whisper (OpenAI)
- Ultralytics (YOLOv8)
- OpenCV
- FFmpeg

### 安装依赖

```bash
pip install fastapi uvicorn
pip install scenedetect[opencv]
pip install openai-whisper
pip install ultralytics
pip install opencv-python
pip install ffmpeg-python
```

### 示例服务器实现 (FastAPI)

```python
# ai_service_server.py
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import scenedetect
from scenedetect import VideoManager, SceneManager
from scenedetect.detectors import ContentDetector
import whisper
from ultralytics import YOLO
import cv2
import numpy as np

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 加载模型
whisper_model = whisper.load_model("base")
yolo_model = YOLO("yolov8n.pt")

class SceneDetectRequest(BaseModel):
    videoPath: str
    threshold: float = 0.35

class WhisperRequest(BaseModel):
    audioPath: str
    model: str = "base"
    language: str = None

class YOLORequest(BaseModel):
    imagePath: str
    model: str = "yolov8n"

@app.post("/api/scenedetect")
async def detect_scenes(request: SceneDetectRequest):
    """场景检测"""
    try:
        video_manager = VideoManager([request.videoPath])
        scene_manager = SceneManager()
        scene_manager.add_detector(ContentDetector(threshold=request.threshold))
        
        video_manager.start()
        scene_manager.detect_scenes(frame_source=video_manager)
        
        scene_list = scene_manager.get_scene_list()
        fps = video_manager.get_framerate()
        
        scenes = []
        for i, scene in enumerate(scene_list):
            start_frame, end_frame = scene
            start_time = start_frame.get_seconds()
            end_time = end_frame.get_seconds()
            
            scenes.append({
                'startFrame': start_frame.get_frames(),
                'endFrame': end_frame.get_frames(),
                'startTime': format_timecode(start_time),
                'endTime': format_timecode(end_time),
                'confidence': 0.95  # SceneDetect doesn't provide confidence
            })
        
        return {'scenes': scenes}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/whisper")
async def transcribe_audio(request: WhisperRequest):
    """语音识别"""
    try:
        result = whisper_model.transcribe(
            request.audioPath,
            language=request.language
        )
        
        segments = []
        for segment in result['segments']:
            segments.append({
                'start': segment['start'],
                'end': segment['end'],
                'text': segment['text'].strip(),
                'confidence': segment.get('confidence', 0.9)
            })
        
        return {
            'segments': segments,
            'language': result['language'],
            'fullText': result['text']
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/yolo")
async def analyze_frame(request: YOLORequest):
    """视觉分析"""
    try:
        # 读取图像
        image = cv2.imread(request.imagePath)
        
        # YOLO 检测
        results = yolo_model(image)
        
        detections = []
        for result in results:
            boxes = result.boxes
            for box in boxes:
                detections.append({
                    'class': result.names[int(box.cls[0])],
                    'confidence': float(box.conf[0]),
                    'bbox': box.xyxy[0].tolist()
                })
        
        # 生成描述
        description = generate_description(detections)
        
        return {
            'detections': detections,
            'description': description
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/extract-frame")
async def extract_frame(request: dict):
    """提取关键帧"""
    try:
        video_path = request['videoPath']
        timecode = request['timecode']
        
        # 解析时间码
        seconds = parse_timecode(timecode)
        
        # 使用 OpenCV 提取帧
        cap = cv2.VideoCapture(video_path)
        fps = cap.get(cv2.CAP_PROP_FPS)
        frame_number = int(seconds * fps)
        
        cap.set(cv2.CAP_PROP_POS_FRAMES, frame_number)
        ret, frame = cap.read()
        cap.release()
        
        if not ret:
            raise Exception("Failed to extract frame")
        
        # 保存帧
        output_path = f"/tmp/frame_{int(seconds)}.jpg"
        cv2.imwrite(output_path, frame)
        
        return {'framePath': output_path}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def format_timecode(seconds):
    """格式化时间码"""
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}"

def parse_timecode(timecode):
    """解析时间码为秒数"""
    parts = timecode.split(':')
    if len(parts) == 3:
        return int(parts[0]) * 3600 + int(parts[1]) * 60 + int(parts[2])
    return 0

def generate_description(detections):
    """根据检测结果生成描述"""
    if not detections:
        return "画面中没有检测到明显物体"
    
    # 统计物体类别
    classes = {}
    for det in detections:
        cls = det['class']
        classes[cls] = classes.get(cls, 0) + 1
    
    # 生成描述
    items = []
    for cls, count in classes.items():
        if count > 1:
            items.append(f"{count}个{cls}")
        else:
            items.append(f"一个{cls}")
    
    return f"画面中有{', '.join(items)}"

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

### 运行服务器

```bash
python ai_service_server.py
```

---

## 3. 文件系统和预览服务

这些服务可以集成到同一个 FastAPI 服务器中（端口 8000）。

### 添加文件系统端点

```python
# 添加到 ai_service_server.py

import os
import hashlib
from pathlib import Path

@app.post("/api/fs/scan")
async def scan_directory(request: dict):
    """扫描目录"""
    try:
        dir_path = request['path']
        files = []
        total_size = 0
        video_count = 0
        audio_count = 0
        
        for root, dirs, filenames in os.walk(dir_path):
            for filename in filenames:
                file_path = os.path.join(root, filename)
                stat = os.stat(file_path)
                
                file_info = {
                    'path': file_path,
                    'name': filename,
                    'size': stat.st_size,
                    'type': get_mime_type(filename),
                    'modified': stat.st_mtime,
                    'isDirectory': False
                }
                
                files.append(file_info)
                total_size += stat.st_size
                
                if filename.endswith(('.mov', '.mp4', '.mxf')):
                    video_count += 1
                elif filename.endswith(('.wav', '.mp3')):
                    audio_count += 1
        
        return {
            'files': files,
            'totalSize': total_size,
            'videoCount': video_count,
            'audioCount': audio_count
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/fs/hash")
async def calculate_hash(request: dict):
    """计算文件哈希"""
    try:
        file_path = request['path']
        
        hasher = hashlib.md5()
        with open(file_path, 'rb') as f:
            for chunk in iter(lambda: f.read(4096), b""):
                hasher.update(chunk)
        
        return {'hash': hasher.hexdigest()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/preview/stream")
async def get_video_stream(request: dict):
    """获取视频流 URL"""
    try:
        video_path = request['videoPath']
        
        # 在实际应用中，这里应该设置一个视频流服务器
        # 这里返回一个本地文件 URL
        return {'streamUrl': f"file://{video_path}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def get_mime_type(filename):
    """获取文件 MIME 类型"""
    ext = filename.lower().split('.')[-1]
    mime_types = {
        'mov': 'video/quicktime',
        'mp4': 'video/mp4',
        'mxf': 'application/mxf',
        'wav': 'audio/wav',
        'mp3': 'audio/mpeg'
    }
    return mime_types.get(ext, 'application/octet-stream')
```

---

## 4. 部署和配置

### 开发环境

```bash
# 终端 1: 启动 Resolve API 服务器
python resolve_api_server.py

# 终端 2: 启动 AI 服务器
python ai_service_server.py

# 终端 3: 启动前端
npm run dev
```

### 生产环境

使用 Docker 容器化部署：

```dockerfile
# Dockerfile.ai-service
FROM python:3.9

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY ai_service_server.py .

CMD ["uvicorn", "ai_service_server:app", "--host", "0.0.0.0", "--port", "8000"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  ai-service:
    build:
      context: .
      dockerfile: Dockerfile.ai-service
    ports:
      - "8000:8000"
    volumes:
      - ./media:/media
    environment:
      - PYTHONUNBUFFERED=1

  resolve-api:
    build:
      context: .
      dockerfile: Dockerfile.resolve-api
    ports:
      - "9000:9000"
    volumes:
      - ./media:/media
    environment:
      - PYTHONUNBUFFERED=1
```

---

## 5. 前端配置

在前端代码中，可以通过环境变量配置服务器地址：

```typescript
// .env.local
VITE_RESOLVE_API_URL=http://localhost:9000/api
VITE_AI_SERVICE_URL=http://localhost:8000/api
VITE_USE_MOCK_SERVICES=false  # 设置为 false 使用真实服务
```

---

## 📝 注意事项

1. **DaVinci Resolve Studio 许可**: 需要 Studio 版本才能使用 Python API
2. **GPU 加速**: YOLO 和 Whisper 建议使用 GPU 加速
3. **存储空间**: 视频处理需要大量临时存储空间
4. **网络安全**: 生产环境需要添加认证和授权机制
5. **性能优化**: 考虑使用任务队列（Celery）处理长时间运行的任务

---

## 🔧 故障排除

### Resolve API 连接失败
- 确保 DaVinci Resolve 正在运行
- 检查 Scripting API 是否已启用
- 验证 Python API 是否正确安装

### AI 模型加载失败
- 检查模型文件是否已下载
- 确认 GPU 驱动是否正确安装
- 尝试使用 CPU 模式

### 文件访问权限问题
- 确保服务器有读取媒体文件的权限
- 检查文件路径是否正确
- 验证网络共享是否已挂载

---

**版本**: v1.0.0  
**更新日期**: 2026-02-09
