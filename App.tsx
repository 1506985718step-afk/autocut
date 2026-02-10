import React, { useState, useEffect, useCallback } from 'react';
import StageList from './components/StageList';
import AssetTable from './components/AssetTable';
import ShotCardGrid from './components/ShotCardGrid';
import DirectorPanel from './components/DirectorPanel';
import SetupStage from './components/SetupStage';
import ExecutionStage from './components/ExecutionStage';
import ReviewStage from './components/ReviewStage';
import ExportStage from './components/ExportStage';
import RecognitionStage from './components/RecognitionStage';
import IngestStage from './components/IngestStage';
import HelpPanel from './components/HelpPanel';
import ProjectPanel from './components/ProjectPanel';
import NotificationSystem, { useNotifications } from './components/NotificationSystem';
import { INITIAL_STAGES, MOCK_ASSETS, MOCK_SHOTCARDS } from './constants';
import { PipelineStage, StageStatus, DirectorResult, Shotcard } from './types';
import { CheckCircle2, AlertTriangle, ArrowRight, Save, FolderOpen, Keyboard, Undo2, Redo2 } from 'lucide-react';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useHistory } from './hooks/useHistory';
import { autoSaveProjectState, loadAutoSave, clearAutoSave, ProjectState } from './services/storageService';

export default function App() {
  const [stages, setStages] = useState<PipelineStage[]>(INITIAL_STAGES);
  const [currentStageId, setCurrentStageId] = useState<number>(0);
  const [directorResult, setDirectorResult] = useState<DirectorResult | null>(null);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);
  const [shotcards, setShotcards] = useState<Shotcard[]>(MOCK_SHOTCARDS);
  const [showHelp, setShowHelp] = useState(false);
  const [showProject, setShowProject] = useState(false);
  const [projectName, setProjectName] = useState('AutoCut_Project_01');

  // Notifications
  const { notifications, removeNotification, success, error, warning, info } = useNotifications();

  // History for undo/redo
  const {
    state: historyState,
    setState: setHistoryState,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useHistory({ stages, currentStageId, directorResult });

  // Sync history state with component state
  useEffect(() => {
    setStages(historyState.stages);
    setCurrentStageId(historyState.currentStageId);
    setDirectorResult(historyState.directorResult);
  }, [historyState]);

  useEffect(() => {
    // Initial check on mount
    if (!process.env.API_KEY) {
        setApiKeyMissing(true);
    }

    // Check for autosave
    const autosave = loadAutoSave();
    if (autosave) {
      const shouldRestore = confirm('检测到未保存的项目，是否恢复？');
      if (shouldRestore) {
        loadProjectFromState(autosave);
        info('已恢复自动保存的项目');
        clearAutoSave();
      }
    }
  }, []);

  // Initialize first stage on load
  useEffect(() => {
      if (stages[0].status === StageStatus.PENDING) {
          updateStageStatus(0, StageStatus.RUNNING);
      }
  }, []);

  // Auto-save every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      autoSaveProjectState({
        currentStageId,
        stages,
        directorResult,
        assets: MOCK_ASSETS,
        shotcards,
        projectName,
      });
    }, 30000);
    return () => clearInterval(interval);
  }, [currentStageId, stages, directorResult, shotcards, projectName]);

  // Keyboard shortcuts
  useKeyboardShortcuts([
    {
      key: 's',
      ctrl: true,
      action: () => {
        setShowProject(true);
        success('按 Ctrl+S 保存项目');
      },
      description: '保存项目',
    },
    {
      key: 'z',
      ctrl: true,
      action: () => {
        if (canUndo) {
          undo();
          info('已撤销');
        }
      },
      description: '撤销',
    },
    {
      key: 'z',
      ctrl: true,
      shift: true,
      action: () => {
        if (canRedo) {
          redo();
          info('已重做');
        }
      },
      description: '重做',
    },
    {
      key: 'ArrowRight',
      ctrl: true,
      action: () => {
        if (!isNextDisabled()) {
          advanceStage();
        }
      },
      description: '下一阶段',
    },
    {
      key: 'e',
      ctrl: true,
      action: () => {
        setShowProject(true);
      },
      description: '导出项目',
    },
    {
      key: '?',
      shift: true,
      action: () => setShowHelp(true),
      description: '显示帮助',
    },
    {
      key: 'Escape',
      action: () => {
        setShowHelp(false);
        setShowProject(false);
      },
      description: '关闭弹窗',
    },
  ]);

  const updateStageStatus = (id: number, status: StageStatus) => {
    const newStages = stages.map(s => s.id === id ? { ...s, status } : s);
    setStages(newStages);
    setHistoryState({ stages: newStages, currentStageId, directorResult });
  };

  const advanceStage = useCallback(() => {
    if (currentStageId >= stages.length - 1) return;

    const nextStageId = currentStageId + 1;
    const newStages = stages.map(s => 
      s.id === currentStageId ? { ...s, status: StageStatus.COMPLETED } : s
    );
    
    setStages(newStages);
    setCurrentStageId(nextStageId);
    setHistoryState({ stages: newStages, currentStageId: nextStageId, directorResult });
    
    // Auto-start logic for next stage
    if (nextStageId === 3 || nextStageId === 5 || nextStageId === 6) {
        // Director (3), Review (5), Export (6) start in WAITING state for user interaction or specific UI
        updateStageStatus(nextStageId, StageStatus.WAITING_FOR_USER);
    } else {
        // Others auto-run
        updateStageStatus(nextStageId, StageStatus.RUNNING);
    }

    success(`进入阶段 ${nextStageId}: ${stages[nextStageId].name}`);
  }, [currentStageId, stages.length, stages, directorResult]);

  const handleStageComplete = () => {
      // Called by components when they finish their internal simulation
      advanceStage();
  };

  const handleDirectorCompletion = (result: DirectorResult) => {
      setDirectorResult(result);
      setHistoryState({ stages, currentStageId, directorResult: result });
      updateStageStatus(3, StageStatus.COMPLETED);
      success('AI 导演分析完成');
  };

  const handleReviewDecision = (approved: boolean) => {
      if (approved) {
          advanceStage();
          success('样片已批准，进入导出阶段');
      } else {
          // Reject: Go back to Director
          const newStages = stages.map(s => {
            if (s.id === 5 || s.id === 4) return { ...s, status: StageStatus.PENDING };
            if (s.id === 3) return { ...s, status: StageStatus.WAITING_FOR_USER };
            return s;
          });
          setStages(newStages);
          setCurrentStageId(3);
          setHistoryState({ stages: newStages, currentStageId: 3, directorResult });
          warning('样片被拒绝，返回 AI 导演阶段重新生成');
      }
  };

  const loadProjectFromState = (state: ProjectState) => {
    setStages(state.stages);
    setCurrentStageId(state.currentStageId);
    setDirectorResult(state.directorResult);
    setShotcards(state.shotcards);
    setProjectName(state.projectName);
    setHistoryState({ 
      stages: state.stages, 
      currentStageId: state.currentStageId, 
      directorResult: state.directorResult 
    });
  };

  const handleShotcardReorder = (newOrder: Shotcard[]) => {
    setShotcards(newOrder);
    info('Shotcard 顺序已更新');
  };

  const renderContent = () => {
    switch (currentStageId) {
      case 0: // Setup
        return (
          <SetupStage 
            isActive={stages[0].status === StageStatus.RUNNING} 
            onComplete={handleStageComplete}
            onApiKeyUpdate={() => setApiKeyMissing(false)}
          />
        );
      case 1: // Ingest
        if (stages[1].status === StageStatus.RUNNING) {
            return <IngestStage isActive={true} onComplete={handleStageComplete} />
        }
        return (
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-white">项目素材</h2>
                    <span className="text-xs text-zinc-500 font-mono">5 个项目 • 1.2 GB • 算法整理完毕</span>
                </div>
                <AssetTable assets={MOCK_ASSETS} />
            </div>
        );
      case 2: // Recognition
        // Show Processing Stage if running
        if (stages[2].status === StageStatus.RUNNING) {
             return <RecognitionStage isActive={true} onComplete={handleStageComplete} />
        }
        // Show Results if completed
        return (
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-white">智能识别结果</h2>
                    <span className="text-xs text-zinc-500 font-mono">发现 {shotcards.length} 个高光片段</span>
                </div>
                <ShotCardGrid shotcards={shotcards} onReorder={handleShotcardReorder} draggable={true} />
            </div>
        );
      case 3: // Director
        if (apiKeyMissing) return <div className="text-red-400 p-8 text-center border border-red-900 bg-red-900/10 rounded">缺少 API Key。无法运行 AI 导演。请刷新页面或在第一步配置密钥。</div>;
        return (
             <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-white">AI 导演控制台</h2>
                </div>
                <DirectorPanel 
                    shotcards={shotcards} 
                    onResultGenerated={handleDirectorCompletion} 
                    result={directorResult} 
                />
            </div>
        );
      case 4: // Execution
        return (
            <ExecutionStage 
                dsl={directorResult?.dsl || null} 
                isActive={stages[4].status === StageStatus.RUNNING}
                onComplete={handleStageComplete}
            />
        );
      case 5: // Review
        return (
            <ReviewStage 
                onApprove={() => handleReviewDecision(true)} 
                onReject={() => handleReviewDecision(false)} 
            />
        );
      case 6: // Export
        return <ExportStage />;
      default:
        return null;
    }
  };

  const isNextDisabled = () => {
      const currentStatus = stages[currentStageId].status;
      if (currentStatus === StageStatus.RUNNING) return true;
      if (currentStageId === 3 && !directorResult) return true; // Block passing Director without Result
      if (currentStageId === 6) return true;
      if (currentStageId === 5) return true; // Review stage handled by internal buttons
      return false;
  };

  return (
    <div className="flex h-screen bg-black text-white font-sans overflow-hidden">
      {/* Sidebar */}
      <StageList stages={stages} currentStageId={currentStageId} />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 border-b border-zinc-800 bg-zinc-900/50 flex items-center justify-between px-6 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="bg-zinc-800 px-3 py-1 rounded text-xs text-zinc-400 font-mono">
                阶段 {currentStageId}: {stages[currentStageId].name}
            </div>
            {stages[currentStageId].status === StageStatus.COMPLETED && (
                <span className="text-emerald-500 text-xs flex items-center gap-1 font-medium bg-emerald-500/10 px-2 py-1 rounded">
                    <CheckCircle2 className="w-3 h-3"/> 已完成
                </span>
            )}
          </div>

          <div className="flex items-center gap-3">
             {apiKeyMissing && (
                 <div className="flex items-center gap-2 text-amber-500 text-xs mr-4 bg-amber-950/30 px-3 py-1 rounded border border-amber-900">
                     <AlertTriangle className="w-3 h-3" />
                     API Key 缺失
                 </div>
             )}

            {/* Undo/Redo */}
            <div className="flex items-center gap-1 border-r border-zinc-700 pr-3">
              <button
                onClick={undo}
                disabled={!canUndo}
                className={`p-2 rounded transition-colors ${
                  canUndo ? 'hover:bg-zinc-800 text-zinc-400 hover:text-white' : 'text-zinc-700 cursor-not-allowed'
                }`}
                title="撤销 (Ctrl+Z)"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                onClick={redo}
                disabled={!canRedo}
                className={`p-2 rounded transition-colors ${
                  canRedo ? 'hover:bg-zinc-800 text-zinc-400 hover:text-white' : 'text-zinc-700 cursor-not-allowed'
                }`}
                title="重做 (Ctrl+Shift+Z)"
              >
                <Redo2 className="w-4 h-4" />
              </button>
            </div>

            {/* Project Actions */}
            <button
              onClick={() => setShowProject(true)}
              className="flex items-center gap-2 px-3 py-2 rounded text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              title="项目管理 (Ctrl+S)"
            >
              <FolderOpen className="w-4 h-4" />
            </button>

            {/* Help */}
            <button
              onClick={() => setShowHelp(true)}
              className="flex items-center gap-2 px-3 py-2 rounded text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              title="键盘快捷键 (?)"
            >
              <Keyboard className="w-4 h-4" />
            </button>
            
            {/* Context-aware buttons for manual navigation if not auto-handled */}
            <button
              onClick={() => advanceStage()}
              disabled={isNextDisabled()}
              className={`flex items-center gap-2 px-6 py-2 rounded font-medium text-sm transition-all
                ${isNextDisabled() 
                  ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed opacity-50' 
                  : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20'}`}
            >
              {stages[currentStageId].status === StageStatus.COMPLETED ? (
                  <>下一阶段 <ArrowRight className="w-4 h-4" /></>
              ) : (
                  <>处理中...</>
              )}
            </button>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 p-6 overflow-y-auto bg-grid-pattern relative">
             {/* Subtle background grid pattern */}
             <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
                style={{backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '24px 24px'}}>
             </div>
             
             <div className="relative z-0 h-full max-w-7xl mx-auto">
                 {renderContent()}
             </div>
        </div>
      </main>

      {/* Modals */}
      <HelpPanel isOpen={showHelp} onClose={() => setShowHelp(false)} />
      <ProjectPanel
        isOpen={showProject}
        onClose={() => setShowProject(false)}
        onLoadProject={loadProjectFromState}
        currentState={{
          currentStageId,
          stages,
          directorResult,
          assets: MOCK_ASSETS,
          shotcards,
          projectName,
        }}
      />

      {/* Notifications */}
      <NotificationSystem notifications={notifications} onRemove={removeNotification} />
    </div>
  );
}