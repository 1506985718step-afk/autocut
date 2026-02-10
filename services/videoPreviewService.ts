import { AppError, ERROR_CODES, withErrorHandling } from '../utils/errorHandler';

// 视频预览 API 配置
const PREVIEW_API_URL = 'http://localhost:8000/api/preview';

export interface PreviewConfig {
  timelineId: string;
  quality: 'low' | 'medium' | 'high';
  startTime?: number;
  endTime?: number;
}

export interface ThumbnailConfig {
  videoPath: string;
  timecode: string;
  width?: number;
  height?: number;
}

/**
 * 生成时间线预览视频
 */
export const generateTimelinePreview = async (config: PreviewConfig): Promise<{
  previewUrl: string;
  duration: number;
}> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${PREVIEW_API_URL}/timeline`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new AppError(
        '生成预览失败',
        ERROR_CODES.API_REQUEST_FAILED
      );
    }

    const data = await response.json();
    return data;
  }, 'generateTimelinePreview');
};

/**
 * 生成缩略图
 */
export const generateThumbnail = async (config: ThumbnailConfig): Promise<string> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${PREVIEW_API_URL}/thumbnail`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new AppError(
        '生成缩略图失败',
        ERROR_CODES.API_REQUEST_FAILED
      );
    }

    const data = await response.json();
    return data.thumbnailUrl;
  }, 'generateThumbnail');
};

/**
 * 获取视频流 URL
 */
export const getVideoStreamUrl = async (videoPath: string): Promise<string> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${PREVIEW_API_URL}/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoPath }),
    });

    if (!response.ok) {
      throw new AppError(
        '获取视频流失败',
        ERROR_CODES.API_REQUEST_FAILED
      );
    }

    const data = await response.json();
    return data.streamUrl;
  }, 'getVideoStreamUrl');
};

/**
 * 生成波形图
 */
export const generateWaveform = async (audioPath: string): Promise<{
  waveformData: number[];
  duration: number;
}> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${PREVIEW_API_URL}/waveform`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioPath }),
    });

    if (!response.ok) {
      throw new AppError(
        '生成波形图失败',
        ERROR_CODES.API_REQUEST_FAILED
      );
    }

    const data = await response.json();
    return data;
  }, 'generateWaveform');
};

// Mock 实现（用于开发测试）
export const mockVideoPreviewService = {
  generateTimelinePreview: async (config: PreviewConfig): Promise<any> => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 创建一个 mock 视频 blob URL
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      // 绘制渐变背景
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, '#667eea');
      gradient.addColorStop(1, '#764ba2');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // 添加文字
      ctx.fillStyle = 'white';
      ctx.font = 'bold 48px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Preview Video', canvas.width / 2, canvas.height / 2);
      ctx.font = '24px Arial';
      ctx.fillText(`Timeline: ${config.timelineId}`, canvas.width / 2, canvas.height / 2 + 50);
    }
    
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          resolve({
            previewUrl: url,
            duration: 30,
          });
        }
      });
    });
  },

  generateThumbnail: async (config: ThumbnailConfig): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 使用 picsum 作为 mock 缩略图
    const seed = config.videoPath.split('/').pop()?.replace(/\.[^.]+$/, '') || 'default';
    return `https://picsum.photos/seed/${seed}/400/225`;
  },

  getVideoStreamUrl: async (videoPath: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // 返回一个示例视频 URL（Big Buck Bunny）
    return 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
  },

  generateWaveform: async (audioPath: string): Promise<any> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 生成模拟波形数据
    const samples = 100;
    const waveformData = Array.from({ length: samples }, () => Math.random());
    
    return {
      waveformData,
      duration: 180,
    };
  },
};

/**
 * 视频播放器组件辅助函数
 */
export class VideoPlayer {
  private video: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private animationFrame: number | null = null;

  constructor(videoElement: HTMLVideoElement, canvasElement?: HTMLCanvasElement) {
    this.video = videoElement;
    this.canvas = canvasElement || null;
  }

  async load(url: string): Promise<void> {
    if (!this.video) throw new Error('Video element not initialized');
    
    return new Promise((resolve, reject) => {
      this.video!.src = url;
      this.video!.onloadedmetadata = () => resolve();
      this.video!.onerror = () => reject(new Error('Failed to load video'));
    });
  }

  play(): void {
    this.video?.play();
  }

  pause(): void {
    this.video?.pause();
  }

  seek(time: number): void {
    if (this.video) {
      this.video.currentTime = time;
    }
  }

  getCurrentTime(): number {
    return this.video?.currentTime || 0;
  }

  getDuration(): number {
    return this.video?.duration || 0;
  }

  setPlaybackRate(rate: number): void {
    if (this.video) {
      this.video.playbackRate = rate;
    }
  }

  captureFrame(): string | null {
    if (!this.video || !this.canvas) return null;
    
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return null;
    
    this.canvas.width = this.video.videoWidth;
    this.canvas.height = this.video.videoHeight;
    ctx.drawImage(this.video, 0, 0);
    
    return this.canvas.toDataURL('image/jpeg', 0.9);
  }

  startFrameCapture(callback: (frame: string) => void, fps: number = 30): void {
    const interval = 1000 / fps;
    let lastTime = 0;

    const capture = (currentTime: number) => {
      if (currentTime - lastTime >= interval) {
        const frame = this.captureFrame();
        if (frame) callback(frame);
        lastTime = currentTime;
      }
      
      this.animationFrame = requestAnimationFrame(capture);
    };

    this.animationFrame = requestAnimationFrame(capture);
  }

  stopFrameCapture(): void {
    if (this.animationFrame !== null) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  destroy(): void {
    this.stopFrameCapture();
    if (this.video) {
      this.video.pause();
      this.video.src = '';
    }
  }
}
