import { PipelineStage, DirectorResult, Asset, Shotcard } from '../types';

export interface ProjectState {
  version: string;
  timestamp: number;
  currentStageId: number;
  stages: PipelineStage[];
  directorResult: DirectorResult | null;
  assets: Asset[];
  shotcards: Shotcard[];
  projectName: string;
}

const STORAGE_KEY = 'autocut_project_state';
const AUTOSAVE_KEY = 'autocut_autosave';

export const saveProjectState = (state: Omit<ProjectState, 'version' | 'timestamp'>): void => {
  try {
    const projectState: ProjectState = {
      ...state,
      version: '1.0.0',
      timestamp: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projectState));
    console.log('✅ Project saved successfully');
  } catch (error) {
    console.error('Failed to save project:', error);
    throw new Error('保存项目失败');
  }
};

export const loadProjectState = (): ProjectState | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    
    const state = JSON.parse(saved) as ProjectState;
    console.log('✅ Project loaded successfully');
    return state;
  } catch (error) {
    console.error('Failed to load project:', error);
    return null;
  }
};

export const autoSaveProjectState = (state: Omit<ProjectState, 'version' | 'timestamp'>): void => {
  try {
    const projectState: ProjectState = {
      ...state,
      version: '1.0.0',
      timestamp: Date.now(),
    };
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(projectState));
  } catch (error) {
    console.error('Autosave failed:', error);
  }
};

export const loadAutoSave = (): ProjectState | null => {
  try {
    const saved = localStorage.getItem(AUTOSAVE_KEY);
    if (!saved) return null;
    return JSON.parse(saved) as ProjectState;
  } catch (error) {
    console.error('Failed to load autosave:', error);
    return null;
  }
};

export const clearAutoSave = (): void => {
  localStorage.removeItem(AUTOSAVE_KEY);
};

export const exportProject = (state: Omit<ProjectState, 'version' | 'timestamp'>): void => {
  const projectState: ProjectState = {
    ...state,
    version: '1.0.0',
    timestamp: Date.now(),
  };
  
  const dataStr = JSON.stringify(projectState, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `${state.projectName}_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const importProject = (file: File): Promise<ProjectState> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const state = JSON.parse(content) as ProjectState;
        resolve(state);
      } catch (error) {
        reject(new Error('无效的项目文件'));
      }
    };
    
    reader.onerror = () => reject(new Error('读取文件失败'));
    reader.readAsText(file);
  });
};

export const listSavedProjects = (): Array<{ key: string; name: string; timestamp: number }> => {
  const projects: Array<{ key: string; name: string; timestamp: number }> = [];
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('autocut_project_')) {
      try {
        const data = JSON.parse(localStorage.getItem(key) || '{}');
        projects.push({
          key,
          name: data.projectName || 'Untitled',
          timestamp: data.timestamp || 0,
        });
      } catch (e) {
        // Skip invalid entries
      }
    }
  }
  
  return projects.sort((a, b) => b.timestamp - a.timestamp);
};
