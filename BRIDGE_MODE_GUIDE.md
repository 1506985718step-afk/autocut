# DaVinci Resolve 桥接模式使用指南

## 概述

由于 DaVinci Resolve Python API 只能在 Resolve 内部运行，我们实现了**桥接模式**：
- 前端调用后端 API
- 后端生成 Python 脚本到 Fusion Scripts 目录
- 用户在 Resolve 中手动执行脚本
- 脚本执行后自动写入结果文件
- 前端读取结果文件获取执行结果

## 工作流程

### 1. 启动服务

```bash
# 启动前端（端口 3000）
npm run dev

# 启动后端（端口 9000）
python backend/resolve_api_server.py
```

### 2. 启动 DaVinci Resolve

- 手动启动 DaVinci Resolve
- 或在前端点击"启动 Resolve"按钮自动启动

### 3. 创建项目

**前端操作：**
1. 在 Setup Stage 配置项目参数（帧率、分辨率等）
2. 点击"开始初始化"

**后端行为：**
- 生成脚本到：`C:\Users\Administrator\AppData\Roaming\Blackmagic Design\DaVinci Resolve\Support\Fusion\Scripts\AutoCut_CreateProject.py`
- 返回脚本信息给前端

**Resolve 操作：**
1. 在 DaVinci Resolve 中打开：`Workspace > Scripts > AutoCut_CreateProject`
2. 脚本执行后会自动创建项目并写入结果文件

**前端行为：**
- 显示提示："请在 Resolve 中执行脚本"
- 可以轮询检查结果文件是否生成

### 4. 导入素材

**前端操作：**
1. 在 Ingest Stage 选择素材路径
2. 点击"导入素材"

**后端行为：**
- 生成脚本：`AutoCut_ImportMedia.py`
- 返回脚本信息

**Resolve 操作：**
1. 执行：`Workspace > Scripts > AutoCut_ImportMedia`
2. 脚本会导入素材并返回素材列表

### 5. 创建时间线

**前端操作：**
1. 在 Execution Stage 生成剪辑方案
2. 点击"执行剪辑"

**后端行为：**
- 生成脚本：`AutoCut_CreateTimeline.py`

**Resolve 操作：**
1. 执行：`Workspace > Scripts > AutoCut_CreateTimeline`
2. 脚本会创建时间线并添加素材

## 脚本位置

### Fusion Scripts 目录
```
C:\Users\Administrator\AppData\Roaming\Blackmagic Design\DaVinci Resolve\Support\Fusion\Scripts\
├── AutoCut_CreateProject.py    # 创建项目
├── AutoCut_ImportMedia.py      # 导入素材
└── AutoCut_CreateTimeline.py   # 创建时间线
```

### 结果文件目录
```
E:\autocut-ai-director\backend\resolve_results\
├── create_project_1234567890.json
├── import_media_1234567891.json
└── create_timeline_1234567892.json
```

## API 端点

### 检查状态
```http
GET /api/status
```

返回：
```json
{
  "connected": true,
  "version": "18.x",
  "currentProject": "AutoCut_Project_123",
  "pendingScripts": ["AutoCut_CreateProject", "AutoCut_ImportMedia"],
  "message": "请在 Resolve 中执行脚本: Workspace > Scripts > AutoCut_*"
}
```

### 启动 Resolve
```http
POST /api/resolve/launch
```

返回：
```json
{
  "success": true,
  "message": "DaVinci Resolve 已启动",
  "alreadyRunning": false
}
```

### 创建项目
```http
POST /api/project/create
Content-Type: application/json

{
  "name": "MyProject",
  "fps": 24,
  "resolution": "1920x1080",
  "orientation": "landscape"
}
```

返回：
```json
{
  "success": true,
  "projectId": "MyProject",
  "scriptName": "AutoCut_CreateProject",
  "scriptPath": "C:\\Users\\...\\AutoCut_CreateProject.py",
  "resultFile": "E:\\...\\create_project_1234567890.json",
  "message": "请在 DaVinci Resolve 中执行脚本: Workspace > Scripts > AutoCut_CreateProject"
}
```

### 导入素材
```http
POST /api/media/import
Content-Type: application/json

{
  "path": "D:\\Videos\\MyFootage"
}
```

返回：
```json
{
  "success": true,
  "scriptName": "AutoCut_ImportMedia",
  "scriptPath": "C:\\Users\\...\\AutoCut_ImportMedia.py",
  "resultFile": "E:\\...\\import_media_1234567891.json",
  "message": "请在 DaVinci Resolve 中执行脚本: Workspace > Scripts > AutoCut_ImportMedia"
}
```

### 获取脚本结果
```http
GET /api/script/result/<result_file>
```

返回（成功）：
```json
{
  "success": true,
  "data": {
    "projectId": "MyProject",
    "projectName": "MyProject"
  }
}
```

返回（失败）：
```json
{
  "success": false,
  "error": "Failed to create project",
  "traceback": "..."
}
```

## 优化建议

### 自动化执行（未来改进）

可以考虑以下方案自动执行脚本：

1. **热文件夹监控**
   - Resolve 监控特定文件夹
   - 检测到新脚本自动执行

2. **Resolve 插件**
   - 开发 Resolve 插件
   - 插件监听 HTTP 请求并执行脚本

3. **定时轮询**
   - Resolve 内部脚本定时检查待执行任务
   - 自动执行并返回结果

### 用户体验优化

1. **前端提示**
   - 显示清晰的执行步骤
   - 提供脚本路径和执行方法
   - 显示执行状态和进度

2. **结果轮询**
   - 前端自动轮询结果文件
   - 检测到结果后自动更新 UI
   - 超时提示用户检查 Resolve

3. **错误处理**
   - 捕获脚本执行错误
   - 显示详细错误信息
   - 提供解决建议

## 故障排除

### 脚本未出现在 Resolve 中

1. 检查 Fusion Scripts 目录是否正确
2. 重启 DaVinci Resolve
3. 检查脚本文件权限

### 脚本执行失败

1. 查看 Resolve Console 错误信息
2. 检查结果文件中的 traceback
3. 确认 Resolve 项目已打开

### 结果文件未生成

1. 确认脚本已执行完成
2. 检查结果文件目录权限
3. 查看 Resolve Console 输出

## 测试流程

### 完整测试步骤

1. **启动服务**
   ```bash
   # 终端 1
   npm run dev
   
   # 终端 2
   python backend/resolve_api_server.py
   ```

2. **启动 Resolve**
   - 手动启动或通过前端启动

3. **创建项目**
   - 前端：配置参数 → 点击"开始初始化"
   - Resolve：`Workspace > Scripts > AutoCut_CreateProject`
   - 验证：项目已创建

4. **导入素材**
   - 前端：选择素材路径 → 点击"导入素材"
   - Resolve：`Workspace > Scripts > AutoCut_ImportMedia`
   - 验证：素材已导入到 Media Pool

5. **创建时间线**
   - 前端：生成剪辑方案 → 点击"执行剪辑"
   - Resolve：`Workspace > Scripts > AutoCut_CreateTimeline`
   - 验证：时间线已创建

## 总结

桥接模式虽然需要手动执行脚本，但提供了：
- ✅ 完全兼容 Resolve API 限制
- ✅ 可靠的脚本执行
- ✅ 清晰的错误信息
- ✅ 灵活的扩展性

未来可以通过插件或自动化方案进一步优化用户体验。
