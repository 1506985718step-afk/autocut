export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const ERROR_CODES = {
  API_KEY_MISSING: 'API_KEY_MISSING',
  API_REQUEST_FAILED: 'API_REQUEST_FAILED',
  STORAGE_ERROR: 'STORAGE_ERROR',
  INVALID_PROJECT_FILE: 'INVALID_PROJECT_FILE',
  RESOLVE_CONNECTION_FAILED: 'RESOLVE_CONNECTION_FAILED',
  FILE_NOT_FOUND: 'FILE_NOT_FOUND',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
};

export const getErrorMessage = (error: any): string => {
  if (error instanceof AppError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'string') {
    return error;
  }

  return '发生未知错误';
};

export const handleError = (error: any, context?: string): AppError => {
  console.error(`Error in ${context || 'unknown context'}:`, error);

  if (error instanceof AppError) {
    return error;
  }

  // Network errors
  if (error.name === 'NetworkError' || error.message?.includes('network')) {
    return new AppError(
      '网络连接失败，请检查您的网络设置',
      ERROR_CODES.NETWORK_ERROR,
      error
    );
  }

  // API errors
  if (error.message?.includes('API') || error.message?.includes('key')) {
    return new AppError(
      'API 调用失败，请检查 API Key 配置',
      ERROR_CODES.API_REQUEST_FAILED,
      error
    );
  }

  // Storage errors
  if (error.name === 'QuotaExceededError') {
    return new AppError(
      '存储空间不足，请清理浏览器缓存',
      ERROR_CODES.STORAGE_ERROR,
      error
    );
  }

  // File errors
  if (error.message?.includes('file') || error.message?.includes('File')) {
    return new AppError(
      '文件操作失败，请检查文件是否存在或有权限访问',
      ERROR_CODES.FILE_NOT_FOUND,
      error
    );
  }

  // Default
  return new AppError(
    getErrorMessage(error),
    ERROR_CODES.UNKNOWN_ERROR,
    error
  );
};

export const withErrorHandling = async <T>(
  fn: () => Promise<T>,
  context: string
): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    throw handleError(error, context);
  }
};
