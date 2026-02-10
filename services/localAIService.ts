import { Shotcard } from '../types';
import { AppError, ERROR_CODES, withErrorHandling } from '../utils/errorHandler';

// 本地 AI 服务配置
const AI_SERVICE_URL = 'http://localhost:8000/api';

export interface SceneDetectResult {
  scenes: Array<{
    startFrame: number;
    endFrame: number;
    startTime: string;
    endTime: string;
    confidence: number;
  }>;
}

export interface WhisperResult {
  segments: Array<{
    start: number;
    end: number;
    text: string;
    confidence: number;
  }>;
  language: string;
  fullText: string;
}

export interface YOLOResult {
  detections: Array<{
    class: string;
    confidence: number;
    bbox: [number, number, number, number];
  }>;
  description: string;
}

/**
 * 场景检测 - SceneDetect
 */
export const detectScenes = async (
  videoPath: string,
  threshold: number = 0.35
): Promise<SceneDetectResult> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${AI_SERVICE_URL}/scenedetect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoPath, threshold }),
    });

    if (!response.ok) {
      throw new AppError(
        'SceneDetect 分析失败',
        ERROR_CODES.API_REQUEST_FAILED
      );
    }

    const data = await response.json();
    return data;
  }, 'detectScenes');
};

/**
 * 语音识别 - Whisper
 */
export const transcribeAudio = async (
  audioPath: string,
  model: 'tiny' | 'base' | 'small' | 'medium' | 'large' = 'base',
  language?: string
): Promise<WhisperResult> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${AI_SERVICE_URL}/whisper`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioPath, model, language }),
    });

    if (!response.ok) {
      throw new AppError(
        'Whisper 语音识别失败',
        ERROR_CODES.API_REQUEST_FAILED
      );
    }

    const data = await response.json();
    return data;
  }, 'transcribeAudio');
};

/**
 * 视觉分析 - YOLO
 */
export const analyzeFrame = async (
  imagePath: string,
  model: 'yolov8n' | 'yolov8s' | 'yolov8m' = 'yolov8n'
): Promise<YOLOResult> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${AI_SERVICE_URL}/yolo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imagePath, model }),
    });

    if (!response.ok) {
      throw new AppError(
        'YOLO 视觉分析失败',
        ERROR_CODES.API_REQUEST_FAILED
      );
    }

    const data = await response.json();
    return data;
  }, 'analyzeFrame');
};

/**
 * 完整的视频分析流程
 */
export const analyzeVideo = async (
  videoPath: string,
  onProgress?: (stage: string, progress: number) => void
): Promise<Shotcard[]> => {
  return withErrorHandling(async () => {
    // 1. 场景检测
    onProgress?.('scene', 0);
    const scenes = await detectScenes(videoPath);
    onProgress?.('scene', 100);

    // 2. 提取音频并识别
    onProgress?.('asr', 0);
    const audioPath = videoPath.replace(/\.[^.]+$/, '.wav');
    const transcription = await transcribeAudio(audioPath);
    onProgress?.('asr', 100);

    // 3. 对每个场景进行视觉分析
    onProgress?.('vision', 0);
    const shotcards: Shotcard[] = [];

    for (let i = 0; i < scenes.scenes.length; i++) {
      const scene = scenes.scenes[i];
      
      // 提取关键帧
      const keyframePath = await extractKeyframe(videoPath, scene.startTime);
      
      // YOLO 分析
      const vision = await analyzeFrame(keyframePath);
      
      // 匹配语音文本
      const matchedText = transcription.segments
        .filter(seg => {
          const segStart = seg.start;
          const sceneStart = parseTimecode(scene.startTime);
          const sceneEnd = parseTimecode(scene.endTime);
          return segStart >= sceneStart && segStart <= sceneEnd;
        })
        .map(seg => seg.text)
        .join(' ') || '[无语音]';

      shotcards.push({
        id: `S${String(i + 1).padStart(3, '0')}`,
        sourceAssetId: videoPath,
        thumbnail: keyframePath,
        description: vision.description,
        asrText: matchedText,
        startTime: scene.startTime,
        endTime: scene.endTime,
      });

      onProgress?.('vision', ((i + 1) / scenes.scenes.length) * 100);
    }

    return shotcards;
  }, 'analyzeVideo');
};

/**
 * 提取关键帧
 */
const extractKeyframe = async (videoPath: string, timecode: string): Promise<string> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${AI_SERVICE_URL}/extract-frame`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoPath, timecode }),
    });

    if (!response.ok) {
      throw new AppError(
        '提取关键帧失败',
        ERROR_CODES.API_REQUEST_FAILED
      );
    }

    const data = await response.json();
    return data.framePath;
  }, 'extractKeyframe');
};

/**
 * 解析时间码为秒数
 */
const parseTimecode = (timecode: string): number => {
  const parts = timecode.split(':').map(Number);
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 0;
};

// Mock 实现（用于开发测试）
export const mockLocalAIService = {
  detectScenes: async (videoPath: string): Promise<SceneDetectResult> => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    return {
      scenes: [
        { startFrame: 0, endFrame: 240, startTime: '00:00:00', endTime: '00:00:10', confidence: 0.95 },
        { startFrame: 241, endFrame: 480, startTime: '00:00:10', endTime: '00:00:20', confidence: 0.92 },
        { startFrame: 481, endFrame: 720, startTime: '00:00:20', endTime: '00:00:30', confidence: 0.88 },
      ],
    };
  },

  transcribeAudio: async (audioPath: string): Promise<WhisperResult> => {
    await new Promise(resolve => setTimeout(resolve, 3000));
    return {
      segments: [
        { start: 0, end: 5, text: '欢迎来到 AutoCut AI 导演系统', confidence: 0.95 },
        { start: 5, end: 10, text: '这是一个革命性的视频剪辑工具', confidence: 0.92 },
        { start: 10, end: 15, text: '让 AI 帮你完成繁琐的剪辑工作', confidence: 0.90 },
      ],
      language: 'zh',
      fullText: '欢迎来到 AutoCut AI 导演系统。这是一个革命性的视频剪辑工具。让 AI 帮你完成繁琐的剪辑工作。',
    };
  },

  analyzeFrame: async (imagePath: string): Promise<YOLOResult> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      detections: [
        { class: 'person', confidence: 0.95, bbox: [100, 100, 300, 400] },
        { class: 'laptop', confidence: 0.88, bbox: [200, 300, 400, 450] },
      ],
      description: '画面中有一个人正在使用笔记本电脑工作',
    };
  },

  analyzeVideo: async (
    videoPath: string,
    onProgress?: (stage: string, progress: number) => void
  ): Promise<Shotcard[]> => {
    // Simulate scene detection
    onProgress?.('scene', 0);
    await new Promise(resolve => setTimeout(resolve, 500));
    onProgress?.('scene', 50);
    await new Promise(resolve => setTimeout(resolve, 500));
    onProgress?.('scene', 100);

    // Simulate ASR
    onProgress?.('asr', 0);
    await new Promise(resolve => setTimeout(resolve, 800));
    onProgress?.('asr', 50);
    await new Promise(resolve => setTimeout(resolve, 800));
    onProgress?.('asr', 100);

    // Simulate vision analysis
    onProgress?.('vision', 0);
    const mockShots = 5;
    for (let i = 0; i < mockShots; i++) {
      await new Promise(resolve => setTimeout(resolve, 400));
      onProgress?.('vision', ((i + 1) / mockShots) * 100);
    }

    return [
      {
        id: 'S001',
        sourceAssetId: videoPath,
        thumbnail: 'https://picsum.photos/seed/ai1/400/225',
        description: '开发者在明亮的办公室中对着镜头讲话',
        asrText: '欢迎来到 AutoCut AI 导演系统',
        startTime: '00:00:00',
        endTime: '00:00:10',
      },
      {
        id: 'S002',
        sourceAssetId: videoPath,
        thumbnail: 'https://picsum.photos/seed/ai2/400/225',
        description: '特写镜头展示代码编辑器界面',
        asrText: '这是一个革命性的视频剪辑工具',
        startTime: '00:00:10',
        endTime: '00:00:20',
      },
      {
        id: 'S003',
        sourceAssetId: videoPath,
        thumbnail: 'https://picsum.photos/seed/ai3/400/225',
        description: '团队成员在讨论项目细节',
        asrText: '让 AI 帮你完成繁琐的剪辑工作',
        startTime: '00:00:20',
        endTime: '00:00:30',
      },
    ];
  },
};
