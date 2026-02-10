import { Asset, EditingDSL } from '../types';
import { AppError, ERROR_CODES, withErrorHandling } from '../utils/errorHandler';

// DaVinci Resolve API 配置
const RESOLVE_API_URL = 'http://localhost:9000/api';

export interface ResolveConnection {
  connected: boolean;
  version?: string;
  projectName?: string;
  pendingScripts?: string[];
}

export interface ResolveProject {
  name: string;
  fps: number;
  resolution: string;
  orientation: 'landscape' | 'portrait';
}

export interface ScriptResponse {
  success: boolean;
  scriptName?: string;  // Optional for direct mode
  scriptPath?: string;  // Optional for direct mode
  resultFile?: string;  // Optional for direct mode
  message: string;
  projectId?: string;
  projectName?: string;
  mode?: 'direct' | 'bridge';  // Indicates which mode was used
  assets?: any[];  // For import media responses
  count?: number;  // For import media responses
}

/**
 * 启动 DaVinci Resolve
 */
export const launchResolve = async (): Promise<{ success: boolean; message: string; alreadyRunning?: boolean }> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${RESOLVE_API_URL}/resolve/launch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new AppError(
        error.error || '启动 DaVinci Resolve 失败',
        ERROR_CODES.RESOLVE_CONNECTION_FAILED
      );
    }

    const data = await response.json();
    return data;
  }, 'launchResolve');
};

/**
 * 检查 DaVinci Resolve 连接状态
 */
export const checkResolveConnection = async (): Promise<ResolveConnection> => {
  return withErrorHandling(async () => {
    try {
      const response = await fetch(`${RESOLVE_API_URL}/status`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new AppError(
          'DaVinci Resolve 未运行或 API 未启用',
          ERROR_CODES.RESOLVE_CONNECTION_FAILED
        );
      }

      const data = await response.json();
      return {
        connected: true,
        version: data.version,
        projectName: data.currentProject,
        pendingScripts: data.pendingScripts,
      };
    } catch (error: any) {
      if (error.name === 'TypeError' || error.message?.includes('fetch')) {
        throw new AppError(
          'DaVinci Resolve API 服务器未响应。请确保:\n1. DaVinci Resolve 正在运行\n2. 已启用 Scripting API\n3. API 服务器运行在 localhost:9000',
          ERROR_CODES.RESOLVE_CONNECTION_FAILED
        );
      }
      throw error;
    }
  }, 'checkResolveConnection');
};

/**
 * 创建新项目
 */
export const createProject = async (config: ResolveProject): Promise<ScriptResponse> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${RESOLVE_API_URL}/project/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new AppError(
        '创建项目失败',
        ERROR_CODES.RESOLVE_CONNECTION_FAILED
      );
    }

    const data = await response.json();
    return data; // Return full response with script info
  }, 'createProject');
};

/**
 * 导入素材到 MediaPool
 */
export const importMedia = async (mediaPath: string): Promise<ScriptResponse> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${RESOLVE_API_URL}/media/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: mediaPath }),
    });

    if (!response.ok) {
      throw new AppError(
        '导入素材失败，请检查路径是否正确',
        ERROR_CODES.FILE_NOT_FOUND
      );
    }

    const data = await response.json();
    return data; // Return full response with script info
  }, 'importMedia');
};

/**
 * 执行剪辑 DSL
 */
export const executeDSL = async (dsl: EditingDSL): Promise<{ success: boolean; timelineId: string }> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${RESOLVE_API_URL}/timeline/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dsl }),
    });

    if (!response.ok) {
      throw new AppError(
        '执行剪辑脚本失败',
        ERROR_CODES.RESOLVE_CONNECTION_FAILED
      );
    }

    const data = await response.json();
    return data;
  }, 'executeDSL');
};

/**
 * 渲染时间线
 */
export const renderTimeline = async (
  timelineId: string,
  outputPath: string,
  format: string,
  codec: string
): Promise<{ jobId: string }> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${RESOLVE_API_URL}/render/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timelineId,
        outputPath,
        format,
        codec,
      }),
    });

    if (!response.ok) {
      throw new AppError(
        '启动渲染失败',
        ERROR_CODES.RESOLVE_CONNECTION_FAILED
      );
    }

    const data = await response.json();
    return data;
  }, 'renderTimeline');
};

/**
 * 获取渲染进度
 */
export const getRenderProgress = async (jobId: string): Promise<{ progress: number; status: string }> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${RESOLVE_API_URL}/render/progress/${jobId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new AppError(
        '获取渲染进度失败',
        ERROR_CODES.RESOLVE_CONNECTION_FAILED
      );
    }

    const data = await response.json();
    return data;
  }, 'getRenderProgress');
};

/**
 * 生成时间线预览
 */
export const generatePreview = async (timelineId: string): Promise<{ previewUrl: string }> => {
  return withErrorHandling(async () => {
    const response = await fetch(`${RESOLVE_API_URL}/timeline/preview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ timelineId }),
    });

    if (!response.ok) {
      throw new AppError(
        '生成预览失败',
        ERROR_CODES.RESOLVE_CONNECTION_FAILED
      );
    }

    const data = await response.json();
    return data;
  }, 'generatePreview');
};

// Mock 实现（用于开发测试，当 Resolve API 不可用时）
export const mockResolveService = {
  checkConnection: async (): Promise<ResolveConnection> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      connected: true,
      version: '18.6.0',
      projectName: 'AutoCut_Mock_Project',
    };
  },

  createProject: async (config: ResolveProject): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return `project_${Date.now()}`;
  },

  importMedia: async (mediaPath: string): Promise<Asset[]> => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    // Return mock assets based on path
    return [];
  },

  executeDSL: async (dsl: EditingDSL): Promise<{ success: boolean; timelineId: string }> => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    return {
      success: true,
      timelineId: `timeline_${Date.now()}`,
    };
  },

  renderTimeline: async (): Promise<{ jobId: string }> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return { jobId: `job_${Date.now()}` };
  },

  getRenderProgress: async (jobId: string): Promise<{ progress: number; status: string }> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const progress = Math.min(100, Math.random() * 100);
    return {
      progress,
      status: progress < 100 ? 'rendering' : 'completed',
    };
  },

  generatePreview: async (timelineId: string): Promise<{ previewUrl: string }> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      previewUrl: 'blob:http://localhost:3000/preview_' + timelineId,
    };
  },
};
