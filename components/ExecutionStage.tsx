import React, { useEffect, useRef, useState } from 'react';
import { EditingDSL } from '../types';
import { Terminal, Cpu } from 'lucide-react';

interface ExecutionStageProps {
  dsl: EditingDSL | null;
  onComplete: () => void;
  isActive: boolean;
}

const ExecutionStage: React.FC<ExecutionStageProps> = ({ dsl, onComplete, isActive }) => {
  const [logs, setLogs] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isActive || !dsl) return;

    let currentShotIndex = 0;
    const totalShots = dsl.sequence.length;
    
    const interval = setInterval(() => {
      if (currentShotIndex >= totalShots) {
        setLogs(prev => [...prev, `\n> 序列渲染完成: ${dsl.title}`]);
        clearInterval(interval);
        setTimeout(onComplete, 1000);
        return;
      }

      const clip = dsl.sequence[currentShotIndex];
      const logMessage = `[RESOLVE_SCRIPT] AppendClip(ID=${clip.shotId}, Duration=${clip.duration}s) >> Timeline OK`;
      
      setLogs(prev => [...prev, logMessage]);
      currentShotIndex++;
      
      // Auto scroll
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }, 800);

    return () => clearInterval(interval);
  }, [isActive, dsl, onComplete]);

  return (
    <div className="flex flex-col items-center justify-center h-full space-y-6 w-full max-w-3xl mx-auto">
        <div className="text-center space-y-2">
             <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-900 border border-zinc-700 mb-4 relative">
                <Cpu className="w-8 h-8 text-purple-500" />
                <div className="absolute inset-0 rounded-full border-t-2 border-purple-500 animate-spin"></div>
             </div>
             <h2 className="text-2xl font-bold text-white">正在执行剪辑脚本</h2>
             <p className="text-zinc-400">正在将 AI 决策转化为 DaVinci Resolve 时间线...</p>
        </div>

        <div className="w-full bg-black border border-zinc-800 rounded-lg overflow-hidden font-mono text-xs shadow-2xl">
            <div className="bg-zinc-900 px-4 py-2 border-b border-zinc-800 flex items-center gap-2">
                <Terminal className="w-3 h-3 text-zinc-400" />
                <span className="text-zinc-400">Resolve Python API Console</span>
            </div>
            <div ref={scrollRef} className="h-64 p-4 overflow-y-auto space-y-1 text-green-500/90">
                <div className="text-zinc-500"># Initializing Timeline '{dsl?.title}'...</div>
                {logs.map((log, i) => (
                    <div key={i}>{log}</div>
                ))}
                {logs.length > 0 && <div className="animate-pulse">_</div>}
            </div>
        </div>
    </div>
  );
};

export default ExecutionStage;
