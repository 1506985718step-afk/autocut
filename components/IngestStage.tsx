import React, { useState, useEffect, useRef } from 'react';
import { FileIcon, Hash, RefreshCw, Mic2, CheckCircle2, FileJson, Activity, HardDrive, Files, GitMerge } from 'lucide-react';
import { ingestAssets, mockFileSystemService } from '../services/fileSystemService';
import { Asset } from '../types';

interface IngestStageProps {
  isActive: boolean;
  onComplete: () => void;
  onAssetsReady?: (assets: Asset[]) => void;
  mediaPath?: string;
}

const IngestStage: React.FC<IngestStageProps> = ({ isActive, onComplete, onAssetsReady, mediaPath = '/Volumes/SSD/Footage/Day01' }) => {
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [syncOffset, setSyncOffset] = useState(0);
  const [activeTask, setActiveTask] = useState<'scan' | 'hash' | 'sync' | 'meta'>('scan');
  const [useRealService, setUseRealService] = useState(false); // 开发模式使用 mock
  const logRef = useRef<HTMLDivElement>(null);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev.slice(-8), `[ALG] ${msg}`]);
  };

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    if (!isActive) return;

    if (useRealService) {
      // 使用真实服务
      runRealIngest();
    } else {
      // 使用模拟服务
      runSimulation();
    }
  }, [isActive, useRealService]);

  const runRealIngest = async () => {
    try {
      const assets = await mockFileSystemService.ingestAssets(mediaPath, (stage, prog, message) => {
        setProgress(prog);
        if (message) addLog(message);
        
        if (stage === 'scan') setActiveTask('scan');
        else if (stage === 'hash') setActiveTask('hash');
        else if (stage === 'sync') setActiveTask('sync');
        else if (stage === 'meta') setActiveTask('meta');
      });

      onAssetsReady?.(assets);
      addLog(`整理完成，共 ${assets.length} 个素材`);
      setTimeout(onComplete, 800);
    } catch (error) {
      console.error('Ingest failed:', error);
      addLog(`错误: ${(error as Error).message}`);
    }
  };

  const runSimulation = () => {
    let timer: ReturnType<typeof setInterval>;
    let step = 0;

    timer = setInterval(() => {
      step++;
      
      // 1. Scanning Phase (0-25%)
      if (step < 25) {
        setActiveTask('scan');
        setProgress(step);
        if (Math.random() > 0.7) addLog(`Scanning ${mediaPath}/Clip_${1000 + step}.mov`);
      }
      // 2. Hashing & Dedup (25-50%)
      else if (step < 50) {
        setActiveTask('hash');
        setProgress(step);
        if (step === 25) addLog("Starting MD5 checksum calculation...");
        if (Math.random() > 0.8) {
          const hash = Math.random().toString(36).substring(7);
          addLog(`Hash generated: ${hash}... Unique.`);
        }
      }
      // 3. Audio Sync (50-80%)
      else if (step < 80) {
        setActiveTask('sync');
        setProgress(step);
        // Animate sync offset
        setSyncOffset(prev => (step % 2 === 0 ? prev + 5 : prev - 2)); 
        if (step === 50) addLog("Audio waveform cross-correlation analysis started...");
        if (step === 75) addLog("Sync lock established: Offset +42ms (Confidence 99.8%)");
      }
      // 4. Metadata (80-100%)
      else if (step < 100) {
        setActiveTask('meta');
        setProgress(step);
        if (step === 80) addLog("Extracting EXIF/XMP metadata...");
        if (step === 90) addLog("Classifying clips based on folder structure rules...");
      }
      // Complete
      else {
        clearInterval(timer);
        addLog("Ingest Pipeline Completed.");
        setTimeout(onComplete, 800);
      }
    }, 100);

    return () => clearInterval(timer);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center max-w-4xl mx-auto w-full space-y-8">
      
      {/* Header */}
      <div className="text-center space-y-2">
         <h2 className="text-2xl font-bold text-white flex items-center justify-center gap-3">
            <RefreshCw className={`w-6 h-6 text-blue-500 ${isActive ? 'animate-spin' : ''}`} />
            算法自动化整理 (Algorithmic Ingest)
         </h2>
         <p className="text-zinc-500 text-sm font-mono">
            Scanning Filesystem • Computing MD5 • Waveform Alignment • Rule-based Tagging
         </p>
      </div>

      {/* Main Process Visualization Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          
          {/* Card 1: Integrity (Hash) */}
          <div className={`p-4 rounded-lg border transition-all duration-300 ${activeTask === 'hash' ? 'bg-zinc-800 border-blue-500' : 'bg-zinc-900 border-zinc-800 opacity-50'}`}>
              <div className="flex items-center gap-3 mb-3">
                  <Hash className="w-5 h-5 text-purple-400" />
                  <h3 className="font-bold text-zinc-300 text-sm">数据完整性</h3>
              </div>
              <div className="space-y-2 font-mono text-[10px] text-zinc-500">
                  <div className="flex justify-between">
                      <span>Checksum Alg</span>
                      <span className="text-zinc-300">MD5</span>
                  </div>
                  <div className="flex justify-between">
                      <span>Dedup Strategy</span>
                      <span className="text-zinc-300">Binary Compare</span>
                  </div>
                  <div className="mt-2 h-1 w-full bg-zinc-700 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-500 transition-all duration-200" style={{width: activeTask === 'hash' ? `${(progress - 25) * 4}%` : activeTask === 'scan' ? '0%' : '100%'}}></div>
                  </div>
              </div>
          </div>

          {/* Card 2: Audio Sync (Visual) */}
          <div className={`p-4 rounded-lg border transition-all duration-300 ${activeTask === 'sync' ? 'bg-zinc-800 border-emerald-500' : 'bg-zinc-900 border-zinc-800 opacity-50'}`}>
              <div className="flex items-center gap-3 mb-3">
                  <Mic2 className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-zinc-300 text-sm">波形同步</h3>
              </div>
              <div className="relative h-16 bg-black rounded border border-zinc-700 overflow-hidden flex flex-col justify-center gap-1 px-1">
                  {/* Reference Waveform */}
                  <div className="flex items-end justify-center gap-[2px] h-6 opacity-50">
                      {Array.from({length: 20}).map((_, i) => (
                          <div key={i} className="w-1 bg-zinc-500" style={{height: `${30 + Math.sin(i)*20}%`}}></div>
                      ))}
                  </div>
                  {/* Matching Waveform (Moves) */}
                  <div className="flex items-start justify-center gap-[2px] h-6" style={{transform: `translateX(${activeTask === 'sync' ? Math.sin(syncOffset/5) * 10 : 0}px)`}}>
                      {Array.from({length: 20}).map((_, i) => (
                          <div key={i} className="w-1 bg-emerald-500" style={{height: `${30 + Math.sin(i)*20}%`}}></div>
                      ))}
                  </div>
                  {/* Center Line */}
                  <div className="absolute top-0 bottom-0 left-1/2 w-px bg-red-500/50"></div>
              </div>
              <div className="mt-2 text-[10px] text-center text-emerald-500 font-mono">
                  {activeTask === 'sync' ? `Offset: ${Math.floor(Math.sin(syncOffset/5) * 50)}ms` : 'Waiting for audio...'}
              </div>
          </div>

          {/* Card 3: Metadata */}
          <div className={`p-4 rounded-lg border transition-all duration-300 ${activeTask === 'meta' ? 'bg-zinc-800 border-orange-500' : 'bg-zinc-900 border-zinc-800 opacity-50'}`}>
              <div className="flex items-center gap-3 mb-3">
                  <FileJson className="w-5 h-5 text-orange-400" />
                  <h3 className="font-bold text-zinc-300 text-sm">元数据分类</h3>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-400 font-mono">
                  <div className="bg-zinc-950 p-2 rounded border border-zinc-700/50">
                      <span className="block text-zinc-600">Regex Rule</span>
                      <span className="text-orange-300">/CamA/.*</span>
                  </div>
                   <div className="bg-zinc-950 p-2 rounded border border-zinc-700/50">
                      <span className="block text-zinc-600">Tag</span>
                      <span className="text-orange-300">A_ROLL</span>
                  </div>
                  <div className="bg-zinc-950 p-2 rounded border border-zinc-700/50">
                      <span className="block text-zinc-600">FPS</span>
                      <span className="text-zinc-300">23.976</span>
                  </div>
                   <div className="bg-zinc-950 p-2 rounded border border-zinc-700/50">
                      <span className="block text-zinc-600">Codec</span>
                      <span className="text-zinc-300">ProRes</span>
                  </div>
              </div>
          </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full space-y-2">
          <div className="flex justify-between text-xs font-mono text-zinc-400">
              <span>Overall Progress</span>
              <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 transition-all duration-100 ease-linear" style={{width: `${progress}%`}}></div>
          </div>
      </div>

      {/* Terminal Log */}
      <div className="w-full bg-black rounded border border-zinc-800 p-3 h-32 overflow-y-auto font-mono text-xs shadow-inner" ref={logRef}>
          {logs.map((log, i) => (
              <div key={i} className="text-zinc-400 whitespace-nowrap">
                  <span className="text-blue-500 mr-2">➜</span>
                  {log}
              </div>
          ))}
          {progress < 100 && <div className="animate-pulse text-blue-500">_</div>}
      </div>

    </div>
  );
};

export default IngestStage;