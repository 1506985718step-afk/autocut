# AutoCut AI 导演 - 项目介绍

<div align="center">

![AutoCut AI Director](https://img.shields.io/badge/AutoCut-AI%20Director-blue?style=for-the-badge)
![Version](https://img.shields.io/badge/version-3.0.0-green?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-orange?style=for-the-badge)

**基于 AI 的智能视频剪辑系统**

*让 AI 成为你的专业剪辑师*

[功能特性](#-核心功能) • [技术架构](#-技术架构) • [快速开始](#-快速开始) • [文档](#-文档)

</div>

---

## 📖 项目简介

**AutoCut AI 导演** 是一个革命性的视频后期制作工具，它将人工智能技术与专业视频剪辑工作流深度整合，实现从素材导入到成片导出的全自动化智能剪辑。

### 🎯 核心理念

传统视频剪辑需要剪辑师花费大量时间在重复性工作上：
- 📂 整理和分类素材
- ✂️ 寻找最佳剪辑点
- 🎬 构思叙事结构
- ⏱️ 反复调整时间线

**AutoCut AI 导演** 通过 AI 技术自动化这些流程，让创作者专注于创意本身。


---

## ✨ 核心功能

### 1️⃣ 智能工程管理
- 🔗 **DaVinci Resolve 集成**: 直接连接专业剪辑软件
- 📁 **自动项目创建**: 一键初始化完整工程结构
- ⚙️ **灵活配置**: 支持多种分辨率、帧率、画幅比例
- 🌐 **远程协作**: OpenClaw 分布式渲染支持

### 2️⃣ 智能素材整理
- 🔍 **自动扫描**: 递归扫描指定目录的所有媒体文件
- 🔐 **哈希去重**: MD5 算法自动识别并移除重复素材
- 🎵 **音频同步**: 波形交叉相关分析，自动对齐多机位音频
- 🏷️ **智能分类**: 基于路径和文件名规则自动分类 A/B/C-Roll

**分类规则**:
- **A-Roll**: 主要采访、对话、主角镜头
- **B-Roll**: 补充镜头、环境、细节
- **C-Roll**: 音频、音乐、音效

### 3️⃣ 本地 AI 智能识别
完全在本地运行，保护数据隐私：

#### 🎬 场景检测 (SceneDetect)
- 内容感知的场景切换检测
- 可调节阈值，适应不同素材风格
- 精确到帧的切分结果

#### 🎤 语音识别 (Whisper)
- 支持多种模型大小 (tiny/base/small/medium/large)
- 多语言支持，自动语言检测
- 生成带时间码的字幕文件

#### 👁️ 视觉分析 (YOLO)
- YOLOv8 物体检测
- 场景理解和描述生成
- 人物、物体、环境识别

**输出**: 自动生成 Shotcards（镜头卡片），包含：
- 缩略图
- 视觉描述
- 语音文本
- 时间码信息


### 4️⃣ AI 导演决策引擎
基于 Google Gemini 的创意决策系统：

#### 📊 故事分析 (Story Analysis)
- 理解素材内容和情感基调
- 分析叙事潜力
- 提供创意方向建议

#### 📝 脚本大纲 (Script Outline)
- 自动生成分场结构
- 估算每场时长
- 逻辑化叙事流程

#### 🎯 剪辑 DSL (Editing DSL)
- 生成可执行的剪辑指令
- 精确的镜头选择和排序
- 每个决策都有 AI 推理说明

**用户交互**:
- 自然语言输入风格需求
- 预设风格模板快速选择
- 三个标签页展示完整决策过程

### 5️⃣ 自动化执行
- 🤖 **DSL 解析**: 将 AI 决策转换为 Resolve 操作
- ⚡ **批量处理**: 自动添加所有片段到时间线
- 📊 **实时反馈**: 终端风格的执行日志
- ✅ **验证机制**: 确保每步操作成功

### 6️⃣ 智能审阅系统
- 🎥 **实时预览**: HTML5 视频播放器
- ⏯️ **完整控制**: 播放/暂停、快进/快退、时间轴拖拽
- ⌨️ **快捷键**: 空格键播放/暂停
- 💬 **反馈机制**: 批注和修改意见
- 🔄 **迭代优化**: 拒绝后返回 AI 导演重新生成

### 7️⃣ 专业导出
- 📦 **多格式支持**: MP4/MOV/MXF
- 🎨 **编码选择**: H.264/ProRes/DNxHR
- 📊 **渲染监控**: 实时进度追踪
- 💾 **灵活输出**: 本地保存或云端分享


---

## 🎨 用户体验特性

### 项目管理
- 💾 **自动保存**: 每 30 秒自动保存项目状态
- 📂 **项目管理面板**: 保存/加载/导出/导入项目
- 🔄 **自动恢复**: 刷新页面时提示恢复未保存项目
- 📤 **JSON 导出**: 完整的项目状态导出

### 历史记录
- ↩️ **撤销/重做**: 完整的操作历史记录
- ⌨️ **快捷键**: Ctrl+Z 撤销，Ctrl+Shift+Z 重做
- 🎯 **智能对比**: 避免重复记录相同状态

### 键盘快捷键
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

### 通知系统
- ✅ **成功提示**: 操作成功的即时反馈
- ❌ **错误提示**: 友好的错误信息
- ⚠️ **警告提示**: 重要操作的提醒
- ℹ️ **信息提示**: 一般性通知
- 🎭 **优雅动画**: 滑入/淡出效果

### 拖拽排序
- 🖱️ **Shotcard 拖拽**: 在识别结果阶段重新排序镜头
- 👁️ **视觉反馈**: 拖拽时的高亮和缩放效果
- 🎯 **精确控制**: 拖放到目标位置


---

## 🏗️ 技术架构

### 前端技术栈
```
React 19.2.4          # UI 框架
TypeScript 5.8.2      # 类型安全
Vite 6.2.0           # 构建工具
Tailwind CSS         # 样式框架
Lucide React         # 图标库
```

### 后端服务
```
DaVinci Resolve API  # 专业剪辑软件集成
Python + Flask       # Resolve API 服务器
Python + FastAPI     # AI 和文件服务
```

### AI 模型
```
Google Gemini        # 创意决策引擎
PySceneDetect        # 场景检测
OpenAI Whisper       # 语音识别
YOLOv8              # 视觉分析
```

### 架构图

```
┌─────────────────────────────────────────────────────────┐
│                     前端应用 (React)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │ 工程管理  │  │ 素材整理  │  │ AI识别   │  │ 导演决策  │ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘ │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │ 执行剪辑  │  │ 审阅系统  │  │ 导出渲染  │               │
│  └──────────┘  └──────────┘  └──────────┘               │
└─────────────────────────────────────────────────────────┘
                          ↓ ↑
┌─────────────────────────────────────────────────────────┐
│                    服务层 (Services)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Resolve API  │  │ 本地 AI 服务  │  │ 文件系统服务  │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│  ┌──────────────┐  ┌──────────────┐                    │
│  │ 视频预览服务  │  │ Gemini API   │                    │
│  └──────────────┘  └──────────────┘                    │
└─────────────────────────────────────────────────────────┘
                          ↓ ↑
┌─────────────────────────────────────────────────────────┐
│                   后端服务器 (Python)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Flask Server │  │ FastAPI      │  │ DaVinci      │  │
│  │ (Resolve)    │  │ (AI & FS)    │  │ Resolve      │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
```


### 文件结构

```
autocut-ai-director/
├── components/              # React 组件
│   ├── SetupStage.tsx      # 工程设置
│   ├── IngestStage.tsx     # 素材整理
│   ├── RecognitionStage.tsx # AI 识别
│   ├── DirectorPanel.tsx   # AI 导演
│   ├── ExecutionStage.tsx  # 执行剪辑
│   ├── ReviewStage.tsx     # 审阅系统
│   ├── ExportStage.tsx     # 导出渲染
│   ├── StageList.tsx       # 阶段列表
│   ├── AssetTable.tsx      # 素材表格
│   ├── ShotCardGrid.tsx    # 镜头卡片
│   ├── HelpPanel.tsx       # 帮助面板
│   ├── ProjectPanel.tsx    # 项目管理
│   └── NotificationSystem.tsx # 通知系统
├── services/               # 服务层
│   ├── resolveService.ts   # Resolve API
│   ├── localAIService.ts   # 本地 AI
│   ├── fileSystemService.ts # 文件系统
│   ├── videoPreviewService.ts # 视频预览
│   ├── geminiService.ts    # Gemini API
│   └── storageService.ts   # 本地存储
├── hooks/                  # 自定义 Hooks
│   ├── useHistory.ts       # 历史记录
│   └── useKeyboardShortcuts.ts # 快捷键
├── utils/                  # 工具函数
│   └── errorHandler.ts     # 错误处理
├── types.ts               # TypeScript 类型
├── constants.ts           # 常量定义
├── App.tsx               # 主应用
└── index.tsx             # 入口文件
```


---

## 🚀 快速开始

### 环境要求

**前端**:
- Node.js 16+
- npm 或 yarn

**后端（可选，开发模式使用 Mock）**:
- Python 3.8+
- DaVinci Resolve Studio 18+
- CUDA（用于 GPU 加速）

### 安装步骤

#### 1. 克隆项目
```bash
git clone https://github.com/your-org/autocut-ai-director.git
cd autocut-ai-director
```

#### 2. 安装依赖
```bash
npm install
```

#### 3. 配置环境变量
```bash
# 复制环境变量模板
cp .env.local.example .env.local

# 编辑 .env.local，添加 Gemini API Key
GEMINI_API_KEY=your_api_key_here
```

#### 4. 启动开发服务器
```bash
npm run dev
```

访问 `http://localhost:3000` 即可使用！

### 开发模式 vs 生产模式

#### 🔧 开发模式（推荐新手）
- ✅ 无需后端服务器
- ✅ 使用 Mock 数据
- ✅ 快速开发和测试
- ✅ 所有功能可用

只需运行 `npm run dev`，所有后端服务都会使用 Mock 实现。

#### 🚀 生产模式（完整功能）
需要部署后端服务器：

```bash
# 终端 1: Resolve API 服务器
cd backend
python resolve_api_server.py

# 终端 2: AI 服务器
python ai_service_server.py

# 终端 3: 前端
npm run dev
```

在组件中设置 `useMockServices = false` 切换到真实服务。


---

## 📚 文档

### 核心文档
- 📖 **[项目介绍](PROJECT_OVERVIEW.md)** - 本文档
- 🎯 **[功能改进](IMPROVEMENTS.md)** - v2.0 功能改进详情
- 🔧 **[后端集成](BACKEND_INTEGRATION.md)** - 后端服务器实现指南
- ✅ **[后端功能](BACKEND_FEATURES_COMPLETED.md)** - v3.0 后端功能完成报告

### API 文档
详见各服务文件的 JSDoc 注释：
- `services/resolveService.ts`
- `services/localAIService.ts`
- `services/fileSystemService.ts`
- `services/videoPreviewService.ts`

### 使用指南

#### 基本工作流

1. **工程设置**
   - 配置 Gemini API Key
   - 选择分辨率、帧率、画幅比例
   - 指定素材路径
   - （可选）连接 OpenClaw 远程节点

2. **素材整理**
   - 自动扫描指定目录
   - 哈希去重
   - 音频同步
   - 智能分类

3. **AI 识别**
   - 场景检测
   - 语音识别
   - 视觉分析
   - 生成 Shotcards

4. **AI 导演**
   - 输入风格需求或选择预设
   - AI 生成故事分析
   - 查看脚本大纲
   - 审阅剪辑 DSL

5. **执行剪辑**
   - 自动执行 DSL
   - 实时查看执行日志
   - 等待完成

6. **审阅样片**
   - 播放预览视频
   - 添加反馈意见
   - 批准或拒绝
   - 拒绝后返回 AI 导演重新生成

7. **导出成片**
   - 选择格式和编码
   - 开始渲染
   - 下载或分享


---

## 🎬 使用场景

### 1. 内容创作者
- 📹 **Vlog 剪辑**: 快速处理大量素材，自动生成精彩片段
- 🎥 **短视频制作**: AI 理解内容，自动匹配节奏和风格
- 📺 **YouTube 视频**: 批量处理，提高产出效率

### 2. 企业宣传
- 🏢 **企业宣传片**: 专业的叙事结构和视觉呈现
- 📊 **产品演示**: 自动突出产品特点和卖点
- 🎓 **培训视频**: 结构化内容，清晰的逻辑流程

### 3. 活动记录
- 💒 **婚礼视频**: 自动识别重要时刻，情感化剪辑
- 🎉 **活动纪录**: 多机位素材自动同步和整理
- 🏆 **赛事集锦**: 快速生成精彩瞬间合集

### 4. 教育培训
- 📚 **在线课程**: 自动添加字幕，结构化章节
- 🎓 **教学视频**: 智能剪辑，突出重点内容
- 💡 **知识分享**: 快速制作高质量教程

### 5. 新闻媒体
- 📰 **新闻剪辑**: 快速处理采访素材
- 🎤 **访谈节目**: 自动识别问答，智能剪辑
- 📡 **直播回放**: 自动生成精华版本


---

## 💡 技术亮点

### 1. 混合 AI 架构
- ☁️ **云端 AI**: Gemini 处理创意决策
- 💻 **本地 AI**: SceneDetect/Whisper/YOLO 保护隐私
- 🔄 **优势互补**: 创意 + 隐私的完美平衡

### 2. 专业工具集成
- 🎬 **DaVinci Resolve**: 行业标准剪辑软件
- 🔌 **Python API**: 深度集成，完整控制
- 🚀 **自动化流程**: 从导入到导出全自动

### 3. 智能决策系统
- 🧠 **理解内容**: 不只是技术分析，更有创意理解
- 📊 **结构化输出**: JSON Schema 确保输出可靠
- 💬 **自然语言**: 用人类语言描述需求

### 4. 开发者友好
- 📦 **Mock 服务**: 无需后端即可开发
- 🔧 **TypeScript**: 完整的类型安全
- 📚 **详细文档**: 每个功能都有说明
- 🎨 **组件化**: 易于扩展和定制

### 5. 用户体验
- ⚡ **实时反馈**: 每个操作都有即时响应
- ⌨️ **快捷键**: 提高操作效率
- 💾 **自动保存**: 永不丢失工作进度
- 🎭 **优雅动画**: 流畅的交互体验


---

## 🔮 未来规划

### 短期目标（v3.1）
- [ ] 支持更多视频格式
- [ ] 批量项目处理
- [ ] 自定义 AI 提示词模板
- [ ] 更多风格预设
- [ ] 性能优化

### 中期目标（v4.0）
- [ ] 多语言界面支持
- [ ] 云端项目同步
- [ ] 团队协作功能
- [ ] 插件系统
- [ ] 自定义 AI 模型

### 长期目标（v5.0）
- [ ] 实时协作剪辑
- [ ] AI 音乐生成
- [ ] 自动配色和调色
- [ ] 3D 场景理解
- [ ] 虚拟摄影机

---

## 🤝 贡献指南

我们欢迎所有形式的贡献！

### 如何贡献

1. **Fork 项目**
2. **创建特性分支** (`git checkout -b feature/AmazingFeature`)
3. **提交更改** (`git commit -m 'Add some AmazingFeature'`)
4. **推送到分支** (`git push origin feature/AmazingFeature`)
5. **开启 Pull Request**

### 贡献类型

- 🐛 **Bug 修复**: 发现并修复问题
- ✨ **新功能**: 添加新的功能
- 📚 **文档**: 改进文档
- 🎨 **UI/UX**: 优化用户界面
- ⚡ **性能**: 提升性能
- 🧪 **测试**: 添加测试用例


---

## 📊 性能指标

### 处理速度（参考值）

| 任务 | 时间 | 说明 |
|------|------|------|
| 素材扫描 | ~2s/100文件 | 取决于磁盘速度 |
| 哈希计算 | ~1s/GB | SSD 更快 |
| 场景检测 | ~0.5x 实时 | 1080p 视频 |
| 语音识别 | ~0.3x 实时 | Base 模型 |
| 视觉分析 | ~30fps | GPU 加速 |
| AI 导演决策 | ~10-30s | 取决于素材数量 |
| DSL 执行 | ~1s/片段 | Resolve API |

### 系统要求

**最低配置**:
- CPU: Intel i5 / AMD Ryzen 5
- RAM: 8GB
- GPU: 集成显卡
- 存储: 100GB 可用空间

**推荐配置**:
- CPU: Intel i7 / AMD Ryzen 7
- RAM: 16GB+
- GPU: NVIDIA RTX 3060+
- 存储: 500GB+ SSD

**专业配置**:
- CPU: Intel i9 / AMD Ryzen 9
- RAM: 32GB+
- GPU: NVIDIA RTX 4080+
- 存储: 1TB+ NVMe SSD


---

## ❓ 常见问题

### Q: 需要 DaVinci Resolve Studio 吗？
A: 开发模式不需要，使用 Mock 服务即可。生产模式需要 Studio 版本才能使用 Python API。

### Q: AI 模型需要联网吗？
A: Gemini 需要联网，但 SceneDetect/Whisper/YOLO 完全在本地运行。

### Q: 支持哪些视频格式？
A: 支持 DaVinci Resolve 支持的所有格式，包括 MOV、MP4、MXF 等。

### Q: 可以自定义 AI 提示词吗？
A: 可以！在 AI 导演阶段输入自然语言描述即可。

### Q: 如何提高处理速度？
A: 使用 GPU 加速、SSD 存储、增加内存、使用更小的 AI 模型。

### Q: 支持多语言吗？
A: 目前界面为中文，Whisper 支持多语言语音识别。

### Q: 可以商用吗？
A: 请查看 LICENSE 文件了解许可证详情。

### Q: 如何报告 Bug？
A: 在 GitHub Issues 中提交问题，请提供详细的复现步骤。

---

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

---

## 🙏 致谢

### 技术支持
- [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve) - 专业剪辑软件
- [Google Gemini](https://ai.google.dev/) - AI 创意引擎
- [PySceneDetect](https://scenedetect.com/) - 场景检测
- [OpenAI Whisper](https://github.com/openai/whisper) - 语音识别
- [Ultralytics YOLOv8](https://github.com/ultralytics/ultralytics) - 物体检测

### 开源社区
- React 团队
- TypeScript 团队
- Vite 团队
- 所有贡献者


---

## 📞 联系我们

- 📧 **Email**: support@autocut-ai.com
- 💬 **Discord**: [加入社区](https://discord.gg/autocut-ai)
- 🐦 **Twitter**: [@AutoCutAI](https://twitter.com/AutoCutAI)
- 📺 **YouTube**: [AutoCut AI 频道](https://youtube.com/@AutoCutAI)
- 📖 **博客**: [blog.autocut-ai.com](https://blog.autocut-ai.com)

---

## 🌟 Star History

如果这个项目对你有帮助，请给我们一个 Star ⭐

[![Star History Chart](https://api.star-history.com/svg?repos=your-org/autocut-ai-director&type=Date)](https://star-history.com/#your-org/autocut-ai-director&Date)

---

<div align="center">

**Made with ❤️ by AutoCut AI Team**

[⬆ 回到顶部](#autocut-ai-导演---项目介绍)

</div>
