# DaVinci Resolve 集成快速启动指南

本指南帮助你快速配置和启动 DaVinci Resolve 集成功能。

---

## 📋 前置要求

### 必需软件
1. **DaVinci Resolve Studio 18+**
   - 下载地址: https://www.blackmagicdesign.com/products/davinciresolve
   - ⚠️ 注意：需要 Studio 版本才能使用 Python API

2. **Python 3.8+**
   - Windows: https://www.python.org/downloads/
   - macOS: 自带或使用 Homebrew: `brew install python3`
   - Linux: `sudo apt install python3 python3-pip`

---

## 🚀 快速启动（3 步）

### 步骤 1: 启用 Resolve Scripting API

1. 打开 DaVinci Resolve
2. 进入 **Preferences** (偏好设置)
3. 选择 **System** > **General**
4. 找到 **External scripting using**
5. 选择 **Local** 或 **Network**
6. 重启 DaVinci Resolve

### 步骤 2: 启动后端服务器

#### Windows 用户
```bash
# 双击运行
backend\start_server.bat

# 或在命令行中运行
cd backend
start_server.bat
```

#### macOS/Linux 用户
```bash
# 添加执行权限
chmod +x backend/start_server.sh

# 运行服务器
cd backend
./start_server.sh
```

服务器启动后会显示：
```
========================================
🎬 DaVinci Resolve API Server
========================================
✅ 成功连接到 DaVinci Resolve
✅ 服务器准备就绪
🌐 监听地址: http://localhost:9000
========================================
```

### 步骤 3: 启动前端应用

```bash
# 在项目根目录
npm run dev
```

访问 `http://localhost:3000`，在工程设置页面点击"检测 Resolve"按钮。

---

## ✅ 验证连接

### 方法 1: 前端界面
1. 打开应用
2. 在工程设置页面查看 "DaVinci Resolve" 状态
3. 如果显示 "✓ 已连接"，说明配置成功

### 方法 2: 直接测试 API
```bash
# 测试连接
curl http://localhost:9000/api/status

# 应该返回类似：
# {"connected":true,"version":"18.6.0","currentProject":null}
```

---

## 🔧 故障排除

### 问题 1: "DaVinci Resolve 未运行或 API 未启用"

**解决方案**:
1. 确保 DaVinci Resolve 正在运行
2. 检查是否启用了 External scripting
3. 重启 DaVinci Resolve
4. 重启后端服务器

### 问题 2: "未安装 DaVinciResolveScript 模块"

**解决方案**:
```bash
pip install DaVinciResolveScript
```

如果安装失败，尝试：
```bash
# Windows
python -m pip install DaVinciResolveScript

# macOS/Linux
python3 -m pip install DaVinciResolveScript
```

### 问题 3: 后端服务器无法启动

**解决方案**:
1. 检查 Python 版本: `python --version` (需要 3.8+)
2. 检查端口占用: 
   - Windows: `netstat -ano | findstr :9000`
   - macOS/Linux: `lsof -i :9000`
3. 手动安装依赖:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

### 问题 4: "连接被拒绝" 或 "fetch failed"

**解决方案**:
1. 确认后端服务器正在运行
2. 检查防火墙设置
3. 确认端口 9000 未被占用
4. 尝试使用 `http://127.0.0.1:9000` 而不是 `localhost`

### 问题 5: 导入素材失败

**解决方案**:
1. 确保素材路径正确且存在
2. 检查文件格式是否被 Resolve 支持
3. 确保有读取权限
4. 尝试使用绝对路径

---

## 🎯 使用模式

### 模式 1: 完整集成模式（推荐）
- ✅ DaVinci Resolve 运行
- ✅ 后端服务器运行
- ✅ 前端应用运行
- 🎬 **功能**: 完整的自动化剪辑流程

### 模式 2: 开发模式（无需 Resolve）
- ❌ DaVinci Resolve 不运行
- ❌ 后端服务器不运行
- ✅ 前端应用运行
- 🎨 **功能**: UI 开发和测试（使用 Mock 数据）

---

## 📊 API 端点说明

| 端点 | 方法 | 功能 |
|------|------|------|
| `/api/status` | GET | 检查连接状态 |
| `/api/project/create` | POST | 创建新项目 |
| `/api/media/import` | POST | 导入素材 |
| `/api/timeline/execute` | POST | 执行剪辑 DSL |
| `/api/render/start` | POST | 开始渲染 |
| `/api/render/progress/:id` | GET | 获取渲染进度 |
| `/api/health` | GET | 健康检查 |

---

## 🔐 安全注意事项

### 本地开发
- 服务器默认监听 `0.0.0.0:9000`
- 仅用于本地开发，不要暴露到公网

### 生产环境
如需在生产环境使用，建议：
1. 添加身份验证
2. 使用 HTTPS
3. 限制访问 IP
4. 添加请求频率限制

---

## 📝 配置文件

### 修改服务器端口

编辑 `backend/resolve_api_server.py`:
```python
# 修改最后一行
app.run(host='0.0.0.0', port=9000, debug=False)
# 改为你想要的端口，例如 8080
```

### 修改前端 API 地址

编辑 `services/resolveService.ts`:
```typescript
// 修改第一行
const RESOLVE_API_URL = 'http://localhost:9000/api';
// 改为你的服务器地址
```

---

## 🎓 进阶使用

### 自动启动 Resolve

后端服务器会自动尝试启动 DaVinci Resolve（如果未运行）。

要禁用此功能，编辑 `resolve_api_server.py`:
```python
# 注释掉自动启动部分
# if launch_resolve():
#     time.sleep(5)
#     resolve = dvr_script.scriptapp("Resolve")
```

### 远程连接

如需从其他设备连接：

1. 在 Resolve 中启用 Network scripting
2. 修改服务器监听地址
3. 配置防火墙规则
4. 更新前端 API 地址

---

## 📞 获取帮助

### 日志位置
- 后端日志: 终端输出
- 前端日志: 浏览器控制台 (F12)

### 常见错误代码
- `503`: Resolve 未连接
- `500`: 服务器内部错误
- `400`: 请求参数错误
- `404`: 端点不存在

### 社区支持
- GitHub Issues: 报告 Bug
- Discord: 实时讨论
- 文档: 查看完整文档

---

## ✨ 成功案例

配置成功后，你应该能够：

1. ✅ 在前端看到 "DaVinci Resolve ✓ 已连接"
2. ✅ 自动创建 Resolve 项目
3. ✅ 导入素材到 MediaPool
4. ✅ 自动构建时间线
5. ✅ 执行渲染任务

---

## 🎬 下一步

配置完成后，查看：
- [完整项目介绍](PROJECT_OVERVIEW.md)
- [后端集成指南](BACKEND_INTEGRATION.md)
- [功能改进文档](IMPROVEMENTS.md)

---

**祝你使用愉快！🚀**
