import { Asset, AssetType, AssetClass, SyncStatus } from '../types';
import { AppError, ERROR_CODES, withErrorHandling } from '../utils/errorHandler';

// 文件系统 API 配置
const FS_API_URL = 'http://localhost:8000/api/fs';

export interface FileInfo {
  path: string;
  name: string;
  size: number;
  type: string;
  modified: number;
  isDirectory: boolean;
}

export interface ScanResult {
  files: FileInfo[];
  totalSize: number;
  videoCount: number;
  audioCount: number;
}

/**
 * 扫描目录获取媒体文件
 */
export const scanDirectory = async (dirPath: string): Promise<ScanResult> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${FS_API_URL}/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: dirPath }),
    });

    if (!response.ok) {
      throw new AppError(
        '扫描目录失败，请检查路径是否存在',
        ERROR_CODES.FILE_NOT_FOUND
      );
    }

    const data = await response.json();
    return data;
  }, 'scanDirectory');
};

/**
 * 获取文件元数据
 */
export const getFileMetadata = async (filePath: string): Promise<{
  duration: string;
  resolution: string;
  fps: number;
  codec: string;
  bitrate: number;
}> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${FS_API_URL}/metadata`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: filePath }),
    });

    if (!response.ok) {
      throw new AppError(
        '获取文件元数据失败',
        ERROR_CODES.FILE_NOT_FOUND
      );
    }

    const data = await response.json();
    return data;
  }, 'getFileMetadata');
};

/**
 * 计算文件哈希值（用于去重）
 */
export const calculateFileHash = async (filePath: string): Promise<string> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${FS_API_URL}/hash`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: filePath }),
    });

    if (!response.ok) {
      throw new AppError(
        '计算文件哈希失败',
        ERROR_CODES.FILE_NOT_FOUND
      );
    }

    const data = await response.json();
    return data.hash;
  }, 'calculateFileHash');
};

/**
 * 音频波形同步分析
 */
export const syncAudioWaveform = async (
  videoPath: string,
  audioPath: string
): Promise<{ offset: number; confidence: number }> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${FS_API_URL}/audio-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoPath, audioPath }),
    });

    if (!response.ok) {
      throw new AppError(
        '音频同步分析失败',
        ERROR_CODES.API_REQUEST_FAILED
      );
    }

    const data = await response.json();
    return data;
  }, 'syncAudioWaveform');
};

/**
 * 根据规则分类素材
 */
export const classifyAsset = (filePath: string, fileName: string): AssetClass => {
  // 基于路径和文件名的规则分类
  const lowerPath = filePath.toLowerCase();
  const lowerName = fileName.toLowerCase();

  // A-Roll: 主要采访、对话、主角镜头
  if (
    lowerPath.includes('/a_roll/') ||
    lowerPath.includes('/camera_a/') ||
    lowerPath.includes('/interview/') ||
    lowerName.includes('interview') ||
    lowerName.includes('main')
  ) {
    return 'A_ROLL';
  }

  // B-Roll: 补充镜头、环境、细节
  if (
    lowerPath.includes('/b_roll/') ||
    lowerPath.includes('/camera_b/') ||
    lowerPath.includes('/broll/') ||
    lowerName.includes('broll') ||
    lowerName.includes('cutaway')
  ) {
    return 'B_ROLL';
  }

  // C-Roll: 音频、音乐、音效
  if (
    lowerPath.includes('/audio/') ||
    lowerPath.includes('/music/') ||
    lowerPath.includes('/sfx/') ||
    lowerName.includes('bgm') ||
    lowerName.includes('music')
  ) {
    return 'C_ROLL';
  }

  return 'UNKNOWN';
};

/**
 * 完整的素材整理流程
 */
export const ingestAssets = async (
  dirPath: string,
  onProgress?: (stage: string, progress: number, message?: string) => void
): Promise<Asset[]> => {
  return withErrorHandling(async () => {
    const assets: Asset[] = [];
    const hashMap = new Map<string, string>(); // hash -> filePath

    // 1. 扫描文件
    onProgress?.('scan', 0, '正在扫描目录...');
    const scanResult = await scanDirectory(dirPath);
    onProgress?.('scan', 100, `发现 ${scanResult.files.length} 个文件`);

    const mediaFiles = scanResult.files.filter(
      f => !f.isDirectory && (
        f.name.endsWith('.mov') ||
        f.name.endsWith('.mp4') ||
        f.name.endsWith('.mxf') ||
        f.name.endsWith('.wav') ||
        f.name.endsWith('.mp3')
      )
    );

    // 2. 哈希去重
    onProgress?.('hash', 0, '正在计算文件哈希...');
    for (let i = 0; i < mediaFiles.length; i++) {
      const file = mediaFiles[i];
      const hash = await calculateFileHash(file.path);
      
      if (hashMap.has(hash)) {
        onProgress?.('hash', ((i + 1) / mediaFiles.length) * 100, `跳过重复文件: ${file.name}`);
        continue;
      }
      
      hashMap.set(hash, file.path);
      onProgress?.('hash', ((i + 1) / mediaFiles.length) * 100, `处理: ${file.name}`);
    }

    const uniqueFiles = Array.from(hashMap.values()).map(path => 
      mediaFiles.find(f => f.path === path)!
    );

    // 3. 提取元数据和分类
    onProgress?.('meta', 0, '正在提取元数据...');
    for (let i = 0; i < uniqueFiles.length; i++) {
      const file = uniqueFiles[i];
      
      const isVideo = file.name.match(/\.(mov|mp4|mxf)$/i);
      const isAudio = file.name.match(/\.(wav|mp3)$/i);
      
      let metadata;
      try {
        metadata = await getFileMetadata(file.path);
      } catch (error) {
        console.warn(`Failed to get metadata for ${file.name}`, error);
        metadata = {
          duration: '00:00:00',
          resolution: 'N/A',
          fps: 0,
          codec: 'Unknown',
          bitrate: 0,
        };
      }

      const asset: Asset = {
        id: `A${String(i + 1).padStart(3, '0')}`,
        filename: file.name,
        duration: metadata.duration,
        type: isVideo ? 'video' : 'audio',
        resolution: metadata.resolution,
        classification: classifyAsset(file.path, file.name),
        syncStatus: 'ORIGINAL',
        path: file.path,
      };

      assets.push(asset);
      onProgress?.('meta', ((i + 1) / uniqueFiles.length) * 100, `分类: ${file.name}`);
    }

    // 4. 音频同步（如果有多个视频和音频）
    const videos = assets.filter(a => a.type === 'video');
    const audios = assets.filter(a => a.type === 'audio' && a.classification !== 'C_ROLL');

    if (videos.length > 0 && audios.length > 0) {
      onProgress?.('sync', 0, '正在分析音频同步...');
      
      for (let i = 0; i < Math.min(videos.length, audios.length); i++) {
        try {
          const syncResult = await syncAudioWaveform(videos[i].path, audios[i].path);
          
          if (syncResult.confidence > 0.8) {
            videos[i].syncStatus = 'SYNCED';
            onProgress?.('sync', ((i + 1) / Math.min(videos.length, audios.length)) * 100, 
              `同步成功: ${videos[i].filename} (偏移 ${syncResult.offset}ms)`);
          } else {
            videos[i].syncStatus = 'FAILED';
            onProgress?.('sync', ((i + 1) / Math.min(videos.length, audios.length)) * 100, 
              `同步失败: ${videos[i].filename}`);
          }
        } catch (error) {
          console.warn(`Sync failed for ${videos[i].filename}`, error);
          videos[i].syncStatus = 'FAILED';
        }
      }
    }

    return assets;
  }, 'ingestAssets');
};

// Mock 实现（用于开发测试）
export const mockFileSystemService = {
  scanDirectory: async (dirPath: string): Promise<ScanResult> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      files: [
        { path: `${dirPath}/video1.mov`, name: 'video1.mov', size: 1024000000, type: 'video/quicktime', modified: Date.now(), isDirectory: false },
        { path: `${dirPath}/video2.mp4`, name: 'video2.mp4', size: 512000000, type: 'video/mp4', modified: Date.now(), isDirectory: false },
        { path: `${dirPath}/audio1.wav`, name: 'audio1.wav', size: 102400000, type: 'audio/wav', modified: Date.now(), isDirectory: false },
      ],
      totalSize: 1638400000,
      videoCount: 2,
      audioCount: 1,
    };
  },

  getFileMetadata: async (filePath: string): Promise<any> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      duration: '00:05:30',
      resolution: '1920x1080',
      fps: 24,
      codec: 'H.264',
      bitrate: 50000000,
    };
  },

  calculateFileHash: async (filePath: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return `hash_${filePath.split('/').pop()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  syncAudioWaveform: async (videoPath: string, audioPath: string): Promise<any> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    return {
      offset: Math.floor(Math.random() * 100) - 50,
      confidence: 0.85 + Math.random() * 0.15,
    };
  },

  ingestAssets: async (
    dirPath: string,
    onProgress?: (stage: string, progress: number, message?: string) => void
  ): Promise<Asset[]> => {
    // Simulate scan
    onProgress?.('scan', 0, '正在扫描目录...');
    await new Promise(resolve => setTimeout(resolve, 500));
    onProgress?.('scan', 100, '发现 5 个文件');

    // Simulate hash
    onProgress?.('hash', 0, '正在计算文件哈希...');
    for (let i = 0; i < 5; i++) {
      await new Promise(resolve => setTimeout(resolve, 200));
      onProgress?.('hash', ((i + 1) / 5) * 100, `处理文件 ${i + 1}/5`);
    }

    // Simulate metadata
    onProgress?.('meta', 0, '正在提取元数据...');
    for (let i = 0; i < 5; i++) {
      await new Promise(resolve => setTimeout(resolve, 300));
      onProgress?.('meta', ((i + 1) / 5) * 100, `分类文件 ${i + 1}/5`);
    }

    // Simulate sync
    onProgress?.('sync', 0, '正在分析音频同步...');
    await new Promise(resolve => setTimeout(resolve, 800));
    onProgress?.('sync', 100, '同步分析完成');

    return [
      {
        id: 'A001',
        filename: 'interview_main.mov',
        duration: '00:10:23',
        type: 'video',
        resolution: '4K',
        classification: 'A_ROLL',
        syncStatus: 'SYNCED',
        path: `${dirPath}/interview_main.mov`,
      },
      {
        id: 'A002',
        filename: 'broll_city.mov',
        duration: '00:02:15',
        type: 'video',
        resolution: '4K',
        classification: 'B_ROLL',
        syncStatus: 'ORIGINAL',
        path: `${dirPath}/broll_city.mov`,
      },
      {
        id: 'A003',
        filename: 'bgm_upbeat.wav',
        duration: '00:03:30',
        type: 'audio',
        resolution: 'N/A',
        classification: 'C_ROLL',
        syncStatus: 'ORIGINAL',
        path: `${dirPath}/bgm_upbeat.wav`,
      },
    ];
  },
};
