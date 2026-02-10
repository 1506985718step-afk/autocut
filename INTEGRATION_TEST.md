# 🧪 AutoCut AI 导演 - 集成测试指南

## ✅ 当前状态

### 已完成
- ✅ **前端应用**: 运行在 http://localhost:3000 (进程 ID: 2)
- ✅ **后端服务器**: 运行在 http://localhost:9000 (进程 ID: 5, Mock 模式)
- ✅ **Python 依赖**: Flask 3.0.0, flask-cors 4.0.0 已安装
- ✅ **DaVinci Resolve 路径**: 已配置 (D:\DaVinciResolve\Resolve.exe)
- ✅ **API 健康检查**: 正常 ✓

### 待完成
- ⏳ **DaVinci Resolve**: 需要启动并启用 Scripting API
- ⏳ **完整模式测试**: 需要真实 Resolve 连接

---

## 🎯 测试步骤

### 测试 1: Mock 模式（当前可用）

**目的**: 验证前后端通信和 UI 功能

**步骤**:
1. 打开浏览器访问: http://localhost:3000
2. 在工程设置页面，点击 **"检测 Resolve"** 按钮
3. 应该显示: **"⚠️ 未连接"** 或 **"未检测到 Resolve"**
4. 继续配置项目参数（分辨率、帧率等）
5. 点击 **"开始初始化"**
6. 观察系统初始化流程（使用 Mock 数据）

**预期结果**:
- ✅ 前端正常显示
- ✅ 可以配置项目参数
- ✅ 可以进入下一阶段
- ✅ 所有 UI 交互正常

---

### 测试 2: 完整模式（需要 DaVinci Resolve）

**目的**: 验证与真实 DaVinci Resolve 的集成

#### 步骤 2.1: 启动 DaVinci Resolve

1. 双击运行: `D:\DaVinciResolve\Resolve.exe`
2. 等待 Resolve 完全启动（约 30-60 秒）

#### 步骤 2.2: 启用 Scripting API

1. 在 Resolve 中，点击菜单 **DaVinci Resolve** > **Preferences**
2. 导航到 **System** > **General**
3. 找到 **External scripting using** 选项
4. 选择 **Local** 或 **Network**
5. 点击 **Save** 保存
6. **完全关闭并重启 DaVinci Resolve**（重要！）

#### 步骤 2.3: 重启后端服务器

在命令行中：
```bash
# 停止当前服务器（Ctrl+C）
# 然后重新启动
cd backend
python resolve_api_server.py
```

**预期输出**:
```
============================================================
🎬 DaVinci Resolve API Server
============================================================
📍 Resolve 路径: D:\DaVinciResolve\Resolve.exe
✅ 成功连接到 DaVinci Resolve
✅ 已连接到 DaVinci Resolve
✅ 服务器准备就绪
🌐 监听地址: http://0.0.0.0:9000
============================================================
```

#### 步骤 2.4: 验证连接

**方法 1: 使用前端界面**
1. 刷新浏览器 (http://localhost:3000)
2. 点击 **"检测 Resolve"** 按钮
3. 应该显示: **"✓ 已连接"**

**方法 2: 使用 API 测试**
```bash
curl http://localhost:9000/api/status
```

**预期返回**:
```json
{
  "connected": true,
  "version": "18.x.x",
  "currentProject": null
}
```

---

### 测试 3: 完整工作流程

**前提**: DaVinci Resolve 已连接

#### 3.1 创建项目

**前端操作**:
1. 在工程设置页面配置参数
2. 点击 **"开始初始化"**

**预期结果**:
- ✅ 在 DaVinci Resolve 中自动创建新项目
- ✅ 项目名称类似: `AutoCut_1707465483`
- ✅ 前端显示初始化进度

**API 测试**:
```bash
curl -X POST http://localhost:9000/api/project/create ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Test_Project\",\"fps\":24,\"resolution\":\"1920x1080\"}"
```

#### 3.2 导入素材

**前端操作**:
1. 进入素材整理阶段
2. 选择素材目录
3. 点击 **"开始扫描"**

**预期结果**:
- ✅ 素材导入到 Resolve MediaPool
- ✅ 前端显示素材列表
- ✅ 显示素材信息（时长、分辨率等）

**API 测试**:
```bash
curl -X POST http://localhost:9000/api/media/import ^
  -H "Content-Type: application/json" ^
  -d "{\"path\":\"C:\\Users\\Administrator\\Videos\\Test\"}"
```

#### 3.3 执行剪辑

**前端操作**:
1. 完成 AI 导演阶段
2. 进入执行剪辑阶段
3. 点击 **"执行 DSL"**

**预期结果**:
- ✅ 在 Resolve 中自动创建时间线
- ✅ 素材按 DSL 排列
- ✅ 前端显示执行日志

**API 测试**:
```bash
curl -X POST http://localhost:9000/api/timeline/execute ^
  -H "Content-Type: application/json" ^
  -d "{\"dsl\":{\"title\":\"Test_Timeline\",\"sequence\":[{\"shotId\":\"shot_001\",\"duration\":5}]}}"
```

#### 3.4 渲染导出

**前端操作**:
1. 进入导出成片阶段
2. 选择格式和编码
3. 点击 **"开始渲染"**

**预期结果**:
- ✅ Resolve 开始渲染
- ✅ 前端显示渲染进度
- ✅ 渲染完成后可下载

**API 测试**:
```bash
curl -X POST http://localhost:9000/api/render/start ^
  -H "Content-Type: application/json" ^
  -d "{\"outputPath\":\"C:\\Users\\Administrator\\Desktop\",\"format\":\"mp4\"}"
```

---

## 🔍 故障排除

### 问题 1: 后端服务器无法启动

**症状**: `python resolve_api_server.py` 报错

**检查清单**:
- [ ] Python 版本 >= 3.8: `python --version`
- [ ] 依赖已安装: `pip list | findstr Flask`
- [ ] 端口 9000 未被占用: `netstat -ano | findstr :9000`

**解决方案**:
```bash
cd backend
pip install -r requirements.txt
python resolve_api_server.py
```

### 问题 2: "DaVinci Resolve 未连接"

**症状**: API 返回 `connected: false`

**检查清单**:
- [ ] DaVinci Resolve 正在运行
- [ ] External scripting 已启用
- [ ] 已重启 Resolve（配置更改后）
- [ ] 后端服务器已重启

**解决方案**:
1. 完全关闭 DaVinci Resolve
2. 重新打开 Resolve
3. 等待完全启动
4. 重启后端服务器

### 问题 3: 前端无法连接后端

**症状**: 前端显示网络错误

**检查清单**:
- [ ] 后端服务器正在运行
- [ ] 访问 http://localhost:9000/api/health 返回 200
- [ ] 浏览器控制台无 CORS 错误

**解决方案**:
```bash
# 检查后端状态
curl http://localhost:9000/api/health

# 如果失败，重启后端
cd backend
python resolve_api_server.py
```

### 问题 4: 导入素材失败

**症状**: API 返回错误或素材未出现

**检查清单**:
- [ ] 素材路径存在且正确
- [ ] 文件格式被 Resolve 支持
- [ ] 有读取权限
- [ ] Resolve 项目已打开

**解决方案**:
1. 使用绝对路径
2. 检查文件格式（MP4, MOV, MXF 等）
3. 在 Resolve 中手动测试导入

---

## 📊 性能基准

### API 响应时间（Mock 模式）
- `/api/health`: < 10ms
- `/api/status`: < 50ms
- `/api/project/create`: < 100ms

### API 响应时间（完整模式）
- `/api/status`: < 200ms
- `/api/project/create`: 1-3s
- `/api/media/import`: 2-10s（取决于文件数量）
- `/api/timeline/execute`: 5-30s（取决于复杂度）
- `/api/render/start`: < 1s（启动渲染）

---

## 🎓 下一步

### 开发模式（当前）
- ✅ 继续开发 UI 功能
- ✅ 测试用户交互
- ✅ 完善 Mock 数据

### 完整模式（推荐）
1. 启动 DaVinci Resolve
2. 启用 Scripting API
3. 重启后端服务器
4. 运行完整工作流测试

### 生产部署
- 配置生产级 WSGI 服务器（Gunicorn, uWSGI）
- 添加身份验证
- 配置 HTTPS
- 添加日志系统
- 设置监控和告警

---

## 📝 测试检查表

### Mock 模式测试
- [ ] 前端应用可访问
- [ ] 后端 API 健康检查通过
- [ ] 工程设置页面正常
- [ ] 可以配置项目参数
- [ ] 可以进入下一阶段
- [ ] 所有 UI 交互正常
- [ ] 快捷键功能正常
- [ ] 项目保存/加载功能正常

### 完整模式测试
- [ ] DaVinci Resolve 已启动
- [ ] Scripting API 已启用
- [ ] 后端成功连接到 Resolve
- [ ] 前端显示 "已连接"
- [ ] 可以创建项目
- [ ] 可以导入素材
- [ ] 可以执行剪辑
- [ ] 可以开始渲染
- [ ] 可以查看渲染进度

---

## 🎬 总结

**当前状态**: 系统已完全启动，运行在 Mock 模式

**可用功能**:
- ✅ 完整的前端 UI
- ✅ 后端 API 服务器
- ✅ Mock 数据演示
- ✅ 所有交互功能

**要启用完整功能**:
1. 启动 DaVinci Resolve
2. 启用 External scripting
3. 重启后端服务器

**文档资源**:
- [项目介绍](PROJECT_OVERVIEW.md)
- [使用指南](USAGE_GUIDE.md)
- [快速启动](QUICK_START_RESOLVE.md)
- [后端集成](BACKEND_INTEGRATION.md)

---

**测试愉快！** 🚀
