import React, { useEffect, useState, useRef } from 'react';
import { Activity, Eye, Mic, Scissors, Terminal, Cpu, Check, Layers } from 'lucide-react';
import { mockLocalAIService } from '../services/localAIService';
import { Shotcard } from '../types';

interface RecognitionStageProps {
  onComplete: () => void;
  isActive: boolean;
  onShotcardsReady?: (shotcards: Shotcard[]) => void;
  videoPath?: string;
}

const RecognitionStage: React.FC<RecognitionStageProps> = ({ onComplete, isActive, onShotcardsReady, videoPath = '/path/to/video.mov' }) => {
  const [progress, setProgress] = useState({ scene: 0, asr: 0, vision: 0 });
  const [logs, setLogs] = useState<string[]>([]);
  const [useRealService, setUseRealService] = useState(false); // 开发模式使用 mock
  const logContainerRef = useRef<HTMLDivElement>(null);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev.slice(-6), `[${new Date().toLocaleTimeString().split(' ')[0]}] ${msg}`]);
  };

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    if (!isActive) return;

    if (useRealService) {
      runRealAnalysis();
    } else {
      runSimulation();
    }
  }, [isActive, useRealService]);

  const runRealAnalysis = async () => {
    try {
      const shotcards = await mockLocalAIService.analyzeVideo(videoPath, (stage, prog) => {
        if (stage === 'scene') {
          setProgress(prev => ({ ...prev, scene: prog }));
          if (prog === 100) addLog("SceneDetect: 场景检测完成");
        } else if (stage === 'asr') {
          setProgress(prev => ({ ...prev, asr: prog }));
          if (prog === 100) addLog("Whisper: 语音识别完成");
        } else if (stage === 'vision') {
          setProgress(prev => ({ ...prev, vision: prog }));
          if (prog === 100) addLog("YOLO: 视觉分析完成");
        }
      });

      onShotcardsReady?.(shotcards);
      addLog(`分析完成，生成 ${shotcards.length} 个 Shotcards`);
      setTimeout(onComplete, 1000);
    } catch (error) {
      console.error('Analysis failed:', error);
      addLog(`错误: ${(error as Error).message}`);
    }
  };

  const runSimulation = () => {
    // Simulation of Scene Detect (Fastest)
    const sceneInterval = setInterval(() => {
      setProgress(prev => {
        if (prev.scene >= 100) return prev;
        const next = Math.min(prev.scene + Math.random() * 5, 100);
        if (next === 100) addLog("SceneDetect: Threshold 0.35 reached at frame 1240");
        else if (Math.random() > 0.8) addLog(`SceneDetect: Analyzing frame ${Math.floor(next * 150)}...`);
        return { ...prev, scene: next };
      });
    }, 200);

    // Simulation of ASR (Medium)
    const asrInterval = setInterval(() => {
      setProgress(prev => {
        if (prev.asr >= 100) return prev;
        const next = Math.min(prev.asr + Math.random() * 2, 100);
        if (next === 100) addLog("Whisper: Transcription complete. SRT generated.");
        else if (Math.random() > 0.9) addLog("Whisper: Decoding audio chunk...");
        return { ...prev, asr: next };
      });
    }, 300);

    // Simulation of Vision (Slowest, compute heavy)
    const visionInterval = setInterval(() => {
      setProgress(prev => {
        if (prev.vision >= 100) return prev;
        const next = Math.min(prev.vision + Math.random() * 1.5, 100);
        if (next === 100) addLog("YOLOv8: Object tagging complete.");
        else if (Math.random() > 0.85) addLog(`MobileNet: Classification confidence ${(Math.random()).toFixed(2)}`);
        return { ...prev, vision: next };
      });
    }, 400);

    return () => {
      clearInterval(sceneInterval);
      clearInterval(asrInterval);
      clearInterval(visionInterval);
    };
  };

  // Check completion
  useEffect(() => {
    if (progress.scene === 100 && progress.asr === 100 && progress.vision === 100) {
      addLog("ALL TASKS COMPLETED. Merging metadata...");
      const timer = setTimeout(onComplete, 1000);
      return () => clearTimeout(timer);
    }
  }, [progress, onComplete]);

  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto w-full">
      <div className="mb-6 flex items-center justify-between">
        <div>
           <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-blue-500" />
            本地智能分析 (Local Inference)
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Running strictly on-device using WebAssembly & Local Engines. No external LLM calls.
          </p>
        </div>
        <div className="flex gap-2">
            <span className="px-2 py-1 bg-zinc-800 rounded text-[10px] font-mono text-zinc-400 border border-zinc-700">OpenCV</span>
            <span className="px-2 py-1 bg-zinc-800 rounded text-[10px] font-mono text-zinc-400 border border-zinc-700">Whisper.cpp</span>
            <span className="px-2 py-1 bg-zinc-800 rounded text-[10px] font-mono text-zinc-400 border border-zinc-700">YOLOv8</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Card 1: Scene Detect */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-zinc-300 flex items-center gap-2">
              <Scissors className="w-4 h-4 text-orange-400" /> SceneDetect
            </h3>
            <span className="text-xs font-mono text-zinc-500">{Math.floor(progress.scene)}%</span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-orange-500 transition-all duration-300" style={{ width: `${progress.scene}%` }}></div>
          </div>
          <div className="mt-4 h-16 bg-zinc-950 rounded border border-zinc-800 flex items-end gap-0.5 px-1 pb-1 opacity-50">
             {/* Fake histogram */}
             {Array.from({ length: 20 }).map((_, i) => (
               <div key={i} className="flex-1 bg-orange-500/30" style={{ height: `${Math.random() * 100}%` }}></div>
             ))}
          </div>
          <p className="text-[10px] text-zinc-500 mt-2">Content-aware cut detection (PySceneDetect)</p>
        </div>

        {/* Card 2: ASR */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-zinc-300 flex items-center gap-2">
              <Mic className="w-4 h-4 text-emerald-400" /> ASR Speech
            </h3>
            <span className="text-xs font-mono text-zinc-500">{Math.floor(progress.asr)}%</span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${progress.asr}%` }}></div>
          </div>
          <div className="mt-4 h-16 bg-zinc-950 rounded border border-zinc-800 flex items-center justify-center px-2 relative">
             <div className="absolute inset-0 flex items-center justify-center gap-1">
                 {/* Fake Waveform */}
                {Array.from({ length: 15 }).map((_, i) => (
                    <div key={i} className="w-1 bg-emerald-500/40 rounded-full animate-pulse" style={{ height: `${Math.random() * 80 + 20}%`, animationDelay: `${i * 0.1}s` }}></div>
                ))}
             </div>
          </div>
          <p className="text-[10px] text-zinc-500 mt-2">Local Whisper model (Tiny/Base)</p>
        </div>

        {/* Card 3: Computer Vision */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-zinc-300 flex items-center gap-2">
              <Eye className="w-4 h-4 text-blue-400" /> Vision
            </h3>
            <span className="text-xs font-mono text-zinc-500">{Math.floor(progress.vision)}%</span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${progress.vision}%` }}></div>
          </div>
           <div className="mt-4 h-16 bg-zinc-950 rounded border border-zinc-800 relative overflow-hidden">
             {/* Fake scanning effect */}
             <div className="absolute top-0 left-0 w-full h-0.5 bg-blue-500/50 shadow-[0_0_10px_rgba(59,130,246,0.5)] animate-[scan_2s_ease-in-out_infinite]"></div>
             <div className="p-2 grid grid-cols-2 gap-2">
                 <div className="h-full bg-zinc-800/50 rounded flex items-center justify-center text-[10px] text-zinc-600">Object</div>
                 <div className="h-full bg-zinc-800/50 rounded flex items-center justify-center text-[10px] text-zinc-600">Face</div>
             </div>
          </div>
          <p className="text-[10px] text-zinc-500 mt-2">Image Classification & Object Detection</p>
        </div>
      </div>

      {/* Terminal Output */}
      <div className="flex-1 bg-black rounded-lg border border-zinc-800 p-4 font-mono text-xs overflow-hidden flex flex-col shadow-inner">
        <div className="flex items-center gap-2 text-zinc-500 mb-2 pb-2 border-b border-zinc-800">
            <Terminal className="w-3 h-3" />
            <span>analysis_log.txt</span>
        </div>
        <div ref={logContainerRef} className="flex-1 overflow-y-auto space-y-1 text-zinc-400">
            {logs.map((log, i) => (
                <div key={i} className="whitespace-nowrap">
                    <span className="text-zinc-600 mr-2">$</span>
                    {log}
                </div>
            ))}
             {progress.scene < 100 && <div className="animate-pulse text-blue-500">_</div>}
        </div>
      </div>
      
      <style>{`
        @keyframes scan {
          0% { top: 0%; }
          50% { top: 100%; }
          100% { top: 0%; }
        }
      `}</style>
    </div>
  );
};

export default RecognitionStage;
