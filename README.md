<div align="center">

# 🎬 AutoCut AI 导演

**基于 AI 的智能视频剪辑系统**

[![Version](https://img.shields.io/badge/version-3.0.0-blue.svg)](https://github.com/your-org/autocut-ai-director)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19.2.4-61dafb.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-blue.svg)](https://www.typescriptlang.org/)

[功能特性](#-功能特性) • [快速开始](#-快速开始) • [文档](#-文档) • [演示](#-演示)

</div>

---

## 📖 简介

AutoCut AI 导演是一个革命性的视频后期制作工具，将 AI 技术与专业视频剪辑工作流深度整合，实现从素材导入到成片导出的全自动化智能剪辑。

### ✨ 核心优势

- 🤖 **AI 驱动**: Google Gemini + 本地 AI 模型
- 🎬 **专业集成**: DaVinci Resolve API 深度整合
- 🚀 **全自动化**: 7 个阶段无缝衔接
- 🔒 **隐私保护**: 本地 AI 处理敏感数据
- 💻 **开发友好**: Mock 服务，无需后端即可开发

---

## 🎯 功能特性

### 智能工作流

```
素材导入 → 自动整理 → AI 识别 → 创意决策 → 自动剪辑 → 智能审阅 → 成片导出
```

### 核心功能

- ✅ **智能素材整理**: 哈希去重、音频同步、自动分类
- ✅ **本地 AI 识别**: SceneDetect + Whisper + YOLO
- ✅ **AI 导演决策**: Gemini 生成故事分析和剪辑方案
- ✅ **自动化执行**: DSL 驱动的时间线构建
- ✅ **实时预览**: HTML5 视频播放器
- ✅ **项目管理**: 自动保存、撤销/重做、导入/导出

---

## 🚀 快速开始

### 环境要求

**前端**:
- Node.js 16+
- npm 或 yarn

**后端（可选）**:
- Python 3.8+
- DaVinci Resolve Studio 18+

### 安装运行

#### 方式 1: 仅前端（开发模式）

```bash
# 1. 克隆项目
git clone https://github.com/your-org/autocut-ai-director.git
cd autocut-ai-director

# 2. 安装依赖
npm install

# 3. 配置 API Key
echo "GEMINI_API_KEY=your_api_key_here" > .env.local

# 4. 启动开发服务器
npm run dev
```

访问 `http://localhost:3000` 开始使用！

> 💡 开发模式使用 Mock 服务，无需 DaVinci Resolve 即可体验所有功能。

#### 方式 2: 完整集成（生产模式）

**步骤 1: 配置 DaVinci Resolve**

1. 启动 DaVinci Resolve Studio
2. 进入 Preferences > System > General
3. 启用 "External scripting using" (选择 Local)
4. 重启 DaVinci Resolve

**步骤 2: 启动后端服务器**

```bash
# Windows
cd backend
start_server.bat

# macOS/Linux
cd backend
chmod +x start_server.sh
./start_server.sh
```

**步骤 3: 启动前端**

```bash
npm run dev
```

**步骤 4: 验证连接**

在应用的工程设置页面，点击"检测 Resolve"按钮，应显示"✓ 已连接"。

> 📚 详细配置指南: [DaVinci Resolve 集成快速启动](QUICK_START_RESOLVE.md)

---

## 📚 文档

- 📖 **[完整项目介绍](PROJECT_OVERVIEW.md)** - 详细的功能说明和架构介绍
- 🎯 **[功能改进文档](IMPROVEMENTS.md)** - v2.0 用户体验改进
- 🔧 **[后端集成指南](BACKEND_INTEGRATION.md)** - Python 服务器实现
- ✅ **[后端功能报告](BACKEND_FEATURES_COMPLETED.md)** - v3.0 后端功能完成

---

## 🎬 演示

### 工作流程

1. **工程设置** - 配置项目参数
2. **素材整理** - 自动扫描和分类
3. **AI 识别** - 场景检测、语音识别、视觉分析
4. **AI 导演** - 生成创意方案
5. **执行剪辑** - 自动构建时间线
6. **审阅样片** - 预览和反馈
7. **导出成片** - 渲染最终视频

### 截图

_即将添加_

---

## 🏗️ 技术栈

**前端**:
- React 19.2.4
- TypeScript 5.8.2
- Vite 6.2.0
- Tailwind CSS

**AI 模型**:
- Google Gemini (创意决策)
- PySceneDetect (场景检测)
- OpenAI Whisper (语音识别)
- YOLOv8 (视觉分析)

**后端**:
- Python + Flask (Resolve API)
- Python + FastAPI (AI 服务)
- DaVinci Resolve Studio

---

## 🤝 贡献

欢迎贡献！请查看 [贡献指南](CONTRIBUTING.md)。

---

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

---

## 🙏 致谢

感谢所有开源项目和贡献者的支持！

---

<div align="center">

**Made with ❤️ by AutoCut AI Team**

[⭐ Star](https://github.com/your-org/autocut-ai-director) • [🐛 Report Bug](https://github.com/your-org/autocut-ai-director/issues) • [💡 Request Feature](https://github.com/your-org/autocut-ai-director/issues)

</div>
