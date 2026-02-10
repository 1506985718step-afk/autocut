import React, { useState, useRef } from 'react';
import { X, Save, FolderOpen, Download, Upload, Trash2, Clock, FileJson } from 'lucide-react';
import { ProjectState, saveProjectState, loadProjectState, exportProject, importProject } from '../services/storageService';

interface ProjectPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadProject: (state: ProjectState) => void;
  currentState: Omit<ProjectState, 'version' | 'timestamp'>;
}

const ProjectPanel: React.FC<ProjectPanelProps> = ({ isOpen, onClose, onLoadProject, currentState }) => {
  const [projectName, setProjectName] = useState(currentState.projectName);
  const [showSuccess, setShowSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleSave = () => {
    try {
      saveProjectState({ ...currentState, projectName });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (error) {
      alert('保存失败：' + (error as Error).message);
    }
  };

  const handleLoad = () => {
    const state = loadProjectState();
    if (state) {
      onLoadProject(state);
      setProjectName(state.projectName);
      onClose();
    } else {
      alert('没有找到保存的项目');
    }
  };

  const handleExport = () => {
    try {
      exportProject({ ...currentState, projectName });
    } catch (error) {
      alert('导出失败：' + (error as Error).message);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const state = await importProject(file);
      onLoadProject(state);
      setProjectName(state.projectName);
      onClose();
    } catch (error) {
      alert('导入失败：' + (error as Error).message);
    }
  };

  const handleClear = () => {
    if (confirm('确定要清除本地保存的项目吗？此操作不可恢复。')) {
      localStorage.removeItem('autocut_project_state');
      alert('已清除');
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('zh-CN');
  };

  const savedState = loadProjectState();

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-lg w-full shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="bg-zinc-800/50 p-6 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <FolderOpen className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">项目管理</h2>
              <p className="text-xs text-zinc-500 mt-0.5">保存、加载和导出项目</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Project Name */}
          <div>
            <label className="text-sm font-medium text-zinc-300 mb-2 block">项目名称</label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              placeholder="我的剪辑项目"
            />
          </div>

          {/* Saved Project Info */}
          {savedState && (
            <div className="bg-zinc-950/50 border border-zinc-800 rounded-lg p-4">
              <div className="flex items-center gap-2 text-sm text-zinc-400 mb-2">
                <Clock className="w-4 h-4" />
                <span>上次保存</span>
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-500">项目名称:</span>
                  <span className="text-zinc-300 font-medium">{savedState.projectName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">保存时间:</span>
                  <span className="text-zinc-300 font-mono">{formatDate(savedState.timestamp)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">当前阶段:</span>
                  <span className="text-zinc-300">{savedState.stages[savedState.currentStageId]?.name}</span>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleSave}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-medium transition-colors"
            >
              <Save className="w-4 h-4" />
              保存项目
            </button>
            <button
              onClick={handleLoad}
              disabled={!savedState}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FolderOpen className="w-4 h-4" />
              加载项目
            </button>
            <button
              onClick={handleExport}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg font-medium transition-colors"
            >
              <Download className="w-4 h-4" />
              导出文件
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg font-medium transition-colors"
            >
              <Upload className="w-4 h-4" />
              导入文件
            </button>
          </div>

          {/* Danger Zone */}
          <div className="pt-4 border-t border-zinc-800">
            <button
              onClick={handleClear}
              disabled={!savedState}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-900/20 hover:bg-red-900/30 text-red-400 rounded-lg font-medium transition-colors border border-red-900/50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4" />
              清除本地保存
            </button>
          </div>

          {/* Success Message */}
          {showSuccess && (
            <div className="bg-emerald-500/10 border border-emerald-500/50 rounded-lg p-3 text-emerald-400 text-sm text-center animate-in fade-in slide-in-from-top-2 duration-200">
              ✓ 项目已保存成功
            </div>
          )}
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImport}
          className="hidden"
        />
      </div>
    </div>
  );
};

export default ProjectPanel;
