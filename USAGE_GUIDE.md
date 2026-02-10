# 🚀 AutoCut AI 导演 - 使用指南

## 📋 当前状态

✅ **前端应用**: 已启动，运行在 http://localhost:3000  
✅ **DaVinci Resolve 路径**: 已配置 (D:\DaVinciResolve\Resolve.exe)  
⏳ **后端服务器**: 待启动  

---

## 🎯 快速开始

### 方式 1: 开发模式（当前运行中）

**特点**: 使用 Mock 数据，无需 DaVinci Resolve

**访问**: http://localhost:3000

**功能**:
- ✅ 完整的 UI 界面
- ✅ 所有阶段流程
- ✅ 模拟数据演示
- ✅ 快捷键和交互
- ✅ 项目保存/加载

**适用场景**:
- UI 开发和测试
- 功能演示
- 学习和体验

---

### 方式 2: 完整模式（真实集成）

**特点**: 连接真实的 DaVinci Resolve

#### 步骤 1: 启动 DaVinci Resolve

1. 双击运行: `D:\DaVinciResolve\Resolve.exe`
2. 等待 Resolve 完全启动

#### 步骤 2: 启用 Scripting API

1. 在 Resolve 中打开 **Preferences** (偏好设置)
2. 导航到 **System** > **General**
3. 找到 **External scripting using**
4. 选择 **Local**
5. 点击 **Save** 保存
6. **重启 DaVinci Resolve**（重要！）

#### 步骤 3: 安装 Python 依赖

打开新的命令行窗口：

```bash
cd backend
pip install -r requirements.txt
```

#### 步骤 4: 启动后端服务器

```bash
# 在 backend 目录下
python resolve_api_server.py
```

或者双击运行：
```bash
backend\start_server.bat
```

**预期输出**:
```
============================================================
🎬 DaVinci Resolve API Server
============================================================
📍 Resolve 路径: D:\DaVinciResolve\Resolve.exe
✅ 成功连接到 DaVinci Resolve
✅ 服务器准备就绪
🌐 监听地址: http://0.0.0.0:9000
============================================================
```

#### 步骤 5: 验证连接

1. 打开浏览器访问 http://localhost:3000
2. 在工程设置页面，点击 **"检测 Resolve"** 按钮
3. 应该显示 **"✓ 已连接"**

---

## 🎬 完整工作流程

### 1. 工程设置
- 配置 Gemini API Key
- 检测 DaVinci Resolve 连接
- 设置项目参数（分辨率、帧率等）
- 指定素材路径

### 2. 素材整理
- 自动扫描指定目录
- MD5 哈希去重
- 音频波形同步
- 智能分类（A/B/C-Roll）

### 3. AI 识别
- SceneDetect 场景检测
- Whisper 语音识别
- YOLO 视觉分析
- 生成 Shotcards

### 4. AI 导演
- 输入风格需求
- AI 生成故事分析
- 查看脚本大纲
- 审阅剪辑 DSL

### 5. 执行剪辑
- 自动执行 DSL
- 构建时间线
- 实时日志输出

### 6. 审阅样片
- 播放预览视频
- 添加反馈意见
- 批准或拒绝

### 7. 导出成片
- 选择格式和编码
- 开始渲染
- 下载成片

---

## ⌨️ 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+S` | 保存项目 |
| `Ctrl+Z` | 撤销 |
| `Ctrl+Shift+Z` | 重做 |
| `Ctrl+→` | 下一阶段 |
| `Ctrl+E` | 导出项目 |
| `?` | 显示帮助 |
| `Space` | 播放/暂停（审阅阶段） |
| `Esc` | 关闭弹窗 |

---

## 🔧 故障排除

### 问题 1: 前端无法访问

**症状**: 浏览器无法打开 http://localhost:3000

**解决方案**:
1. 检查开发服务器是否运行
2. 查看终端是否有错误
3. 尝试重启: `npm run dev`

### 问题 2: "DaVinci Resolve 未连接"

**症状**: 前端显示未连接

**解决方案**:
1. 确保 DaVinci Resolve 正在运行
2. 确认已启用 External scripting
3. 重启 DaVinci Resolve
4. 重启后端服务器
5. 点击"检测 Resolve"按钮

### 问题 3: 后端服务器启动失败

**症状**: 运行 `python resolve_api_server.py` 报错

**可能原因和解决方案**:

**A. 缺少依赖**
```bash
pip install -r requirements.txt
```

**B. 端口被占用**
```bash
# 检查端口 9000
netstat -ano | findstr :9000

# 如果被占用，修改 backend/config.py 中的 SERVER_PORT
```

**C. Python 版本过低**
```bash
python --version
# 需要 Python 3.8 或更高版本
```

### 问题 4: 无法连接到 Resolve API

**症状**: 后端启动但无法连接到 Resolve

**解决方案**:
1. 确认 Resolve 正在运行
2. 检查 External scripting 是否启用
3. 重启 Resolve（配置更改后必须重启）
4. 运行测试脚本:
   ```bash
   cd backend
   python test_resolve.py
   ```

---

## 📊 系统要求

### 最低配置
- CPU: Intel i5 / AMD Ryzen 5
- RAM: 8GB
- GPU: 集成显卡
- 存储: 100GB

### 推荐配置
- CPU: Intel i7 / AMD Ryzen 7
- RAM: 16GB+
- GPU: NVIDIA RTX 3060+
- 存储: 500GB+ SSD

---

## 🎓 学习资源

### 文档
- [完整项目介绍](PROJECT_OVERVIEW.md)
- [功能改进文档](IMPROVEMENTS.md)
- [后端集成指南](BACKEND_INTEGRATION.md)
- [Resolve 快速启动](QUICK_START_RESOLVE.md)

### 视频教程
- 即将推出

---

## 💡 使用技巧

### 1. 项目管理
- 使用 `Ctrl+S` 经常保存
- 项目会每 30 秒自动保存
- 可以导出项目为 JSON 文件备份

### 2. 素材整理
- 使用清晰的文件夹结构
- 按 A/B/C-Roll 分类存放
- 使用有意义的文件名

### 3. AI 导演
- 详细描述你想要的风格
- 可以使用预设模板
- 多次生成选择最佳方案

### 4. 审阅样片
- 使用空格键快速播放/暂停
- 添加详细的反馈意见
- 不满意可以拒绝重新生成

---

## 🆘 获取帮助

### 在线帮助
- 按 `?` 键查看快捷键
- 查看文档目录
- GitHub Issues

### 日志位置
- 前端日志: 浏览器控制台 (F12)
- 后端日志: 终端输出

---

## ✨ 下一步

现在你可以：

1. **体验开发模式**
   - 访问 http://localhost:3000
   - 浏览所有功能
   - 测试交互和快捷键

2. **配置完整模式**
   - 启动 DaVinci Resolve
   - 启用 Scripting API
   - 启动后端服务器
   - 验证连接

3. **开始创作**
   - 准备素材
   - 运行完整工作流
   - 导出成片

---

**祝你使用愉快！** 🎬

如有问题，请查看文档或提交 Issue。
