
import { Asset, Shotcard, PipelineStage, StageStatus } from './types';

export const INITIAL_STAGES: PipelineStage[] = [
  { id: 0, name: '建立工程', description: '启动 Resolve，创建 Project & Bin，导入素材', status: StageStatus.PENDING, logs: [] },
  { id: 1, name: '素材整理', description: '算法自动化: 哈希去重 / 波形同步 / 规则分级', status: StageStatus.PENDING, logs: [] },
  { id: 2, name: '智能识别', description: '本地运算: SceneDetect切片 + Whisper识别 + YOLO视觉分析', status: StageStatus.PENDING, logs: [] },
  { id: 3, name: 'AI 导演', description: '生成导演报告、脚本大纲、剪辑 DSL', status: StageStatus.PENDING, logs: [] },
  { id: 4, name: '执行剪辑', description: 'Resolve DSL 执行，多素材编排', status: StageStatus.PENDING, logs: [] },
  { id: 5, name: '导演评分', description: '样片审阅 (Review) & 循环修改', status: StageStatus.PENDING, logs: [] },
  { id: 6, name: '最终导出', description: '渲染成片 (Final Export)', status: StageStatus.PENDING, logs: [] },
];

export const MOCK_ASSETS: Asset[] = [
  { 
    id: 'A001', 
    filename: 'C001_interview_main.mov', 
    duration: '00:10:23', 
    type: 'video', 
    resolution: '4K',
    classification: 'A_ROLL',
    syncStatus: 'SYNCED',
    path: '/Volumes/SSD/Project01/CameraA/'
  },
  { 
    id: 'A002', 
    filename: 'C002_broll_city.mov', 
    duration: '00:02:15', 
    type: 'video', 
    resolution: '4K',
    classification: 'B_ROLL',
    syncStatus: 'ORIGINAL',
    path: '/Volumes/SSD/Project01/CameraB/'
  },
  { 
    id: 'A003', 
    filename: 'C003_broll_coffee.mov', 
    duration: '00:01:45', 
    type: 'video', 
    resolution: '4K',
    classification: 'B_ROLL',
    syncStatus: 'ORIGINAL',
    path: '/Volumes/SSD/Project01/CameraB/'
  },
  { 
    id: 'A004', 
    filename: 'C004_broll_coding.mov', 
    duration: '00:03:00', 
    type: 'video', 
    resolution: '4K',
    classification: 'B_ROLL',
    syncStatus: 'ORIGINAL',
    path: '/Volumes/SSD/Project01/CameraB/'
  },
  { 
    id: 'A005', 
    filename: 'audio_bgm_upbeat.wav', 
    duration: '00:03:30', 
    type: 'audio', 
    resolution: 'N/A',
    classification: 'C_ROLL',
    syncStatus: 'ORIGINAL',
    path: '/Volumes/SSD/Project01/Audio/'
  },
];

export const MOCK_SHOTCARDS: Shotcard[] = [
  { 
    id: 'S001', 
    sourceAssetId: 'A001', 
    thumbnail: 'https://picsum.photos/seed/tech1/400/225', 
    description: '中景，开发者对着镜头说话，背景是明亮的办公室。', 
    asrText: '我们正在利用先进的 AI 流程构建自动视频剪辑的未来。',
    startTime: '00:00:15',
    endTime: '00:00:25'
  },
  { 
    id: 'S002', 
    sourceAssetId: 'A002', 
    thumbnail: 'https://picsum.photos/seed/city2/400/225', 
    description: '广角延时摄影，黄昏时的城市天际线，车流快速移动。', 
    asrText: '[无语音]',
    startTime: '00:00:00',
    endTime: '00:00:10'
  },
  { 
    id: 'S003', 
    sourceAssetId: 'A004', 
    thumbnail: 'https://picsum.photos/seed/code3/400/225', 
    description: '特写，双手在机械键盘上打字，屏幕上有代码。', 
    asrText: '[键盘敲击声]',
    startTime: '00:01:20',
    endTime: '00:01:30'
  },
  { 
    id: 'S004', 
    sourceAssetId: 'A003', 
    thumbnail: 'https://picsum.photos/seed/coffee4/400/225', 
    description: '慢动作，热咖啡升起的蒸汽。', 
    asrText: '[咖啡馆环境音]',
    startTime: '00:00:05',
    endTime: '00:00:15'
  },
  { 
    id: 'S005', 
    sourceAssetId: 'A001', 
    thumbnail: 'https://picsum.photos/seed/tech5/400/225', 
    description: '特写，开发者自信地微笑。', 
    asrText: '它就是这么无缝衔接，非常完美。',
    startTime: '00:02:10',
    endTime: '00:02:15'
  },
];

export const SETUP_STEPS = [
  "正在连接 Resolve API (localhost:9000)...",
  "验证 API 许可...",
  "创建项目 'AutoCut_Project_01'...",
  "配置时间线帧率...",
  "建立 MediaPool Bin 结构...",
  "从指定路径导入素材...",
  "初步元数据解析..."
];

export const STYLE_PRESETS = [
  "快节奏，充满活力的科技预告片",
  "缓慢感性的纪录片风格",
  "带有故障艺术效果的赛博朋克风格",
  "专业的企业宣传片"
];
