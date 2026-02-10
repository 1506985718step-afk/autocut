import React from 'react';
import { PipelineStage, StageStatus } from '../types';
import { CheckCircle, Circle, PlayCircle, AlertCircle, Loader2 } from 'lucide-react';

interface StageListProps {
  stages: PipelineStage[];
  currentStageId: number;
}

const StageList: React.FC<StageListProps> = ({ stages, currentStageId }) => {
  const getIcon = (status: StageStatus, isCurrent: boolean) => {
    if (status === StageStatus.COMPLETED) return <CheckCircle className="text-emerald-500 w-5 h-5" />;
    if (status === StageStatus.RUNNING) return <Loader2 className="text-blue-500 animate-spin w-5 h-5" />;
    if (status === StageStatus.ERROR) return <AlertCircle className="text-red-500 w-5 h-5" />;
    if (isCurrent) return <PlayCircle className="text-blue-400 w-5 h-5" />;
    return <Circle className="text-zinc-600 w-5 h-5" />;
  };

  return (
    <div className="w-80 bg-zinc-900 border-r border-zinc-800 flex flex-col h-full">
      <div className="p-6 border-b border-zinc-800">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          AutoCut AI 导演
        </h1>
        <p className="text-xs text-zinc-500 mt-1">AI 驱动的后期制作</p>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {stages.map((stage) => {
          const isCurrent = stage.id === currentStageId;
          const isActive = isCurrent || stage.status === StageStatus.RUNNING;
          
          return (
            <div
              key={stage.id}
              className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                isActive ? 'bg-zinc-800/50' : 'hover:bg-zinc-800/30'
              } ${stage.status === StageStatus.COMPLETED ? 'opacity-75' : 'opacity-100'}`}
            >
              <div className="mt-0.5">
                {getIcon(stage.status, isCurrent)}
              </div>
              <div>
                <h3 className={`text-sm font-medium ${isActive ? 'text-white' : 'text-zinc-400'}`}>
                  {stage.name}
                </h3>
                <p className="text-xs text-zinc-500 leading-tight mt-1">{stage.description}</p>
                {stage.status === StageStatus.RUNNING && (
                  <span className="inline-block mt-2 text-[10px] font-mono text-blue-400 bg-blue-400/10 px-1.5 py-0.5 rounded">
                    处理中...
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="p-4 border-t border-zinc-800">
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          服务器已连接
        </div>
      </div>
    </div>
  );
};

export default StageList;