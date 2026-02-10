import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, CheckCircle2, MessageSquare, Pause, SkipBack, SkipForward, MonitorPlay, Loader2 } from 'lucide-react';
import { mockVideoPreviewService } from '../services/videoPreviewService';

interface ReviewStageProps {
  onApprove: () => void;
  onReject: () => void;
  timelineId?: string;
}

const ReviewStage: React.FC<ReviewStageProps> = ({ onApprove, onReject, timelineId }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const duration = 30; // Mock duration: 30 seconds

  useEffect(() => {
    // 加载预览视频
    loadPreview();
  }, [timelineId]);

  const loadPreview = async () => {
    try {
      setLoading(true);
      // 使用 mock 服务获取预览 URL
      const url = await mockVideoPreviewService.getVideoStreamUrl(timelineId || 'timeline_preview');
      setPreviewUrl(url);
    } catch (error) {
      console.error('Failed to load preview:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
    };
  }, [previewUrl]);

  const togglePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (time: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = time;
    setCurrentTime(time);
  };

  const handleSkipBack = () => {
    handleSeek(Math.max(0, currentTime - 5));
  };

  const handleSkipForward = () => {
    handleSeek(Math.min(duration, currentTime + 5));
  };

  useEffect(() => {
    // 键盘快捷键：空格键播放/暂停
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        togglePlayPause();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isPlaying]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const frames = Math.floor((seconds % 1) * 24); // Mock 24fps
    return `00:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full space-y-4">
        <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold text-white">样片审阅</h2>
             <span className="bg-yellow-500/10 text-yellow-500 px-3 py-1 rounded-full text-xs font-mono border border-yellow-500/20">
                v1.0 (Draft)
             </span>
        </div>
        
        {/* Simulated Player */}
        <div className="flex-1 bg-black rounded-lg border border-zinc-800 flex flex-col relative overflow-hidden group shadow-2xl">
                {/* Screen Area */}
                <div className="flex-1 flex items-center justify-center bg-zinc-950 relative overflow-hidden">
                    {loading ? (
                      <div className="text-zinc-500 font-mono flex flex-col items-center gap-4">
                        <Loader2 className="w-8 h-8 animate-spin" />
                        <span>加载预览中...</span>
                      </div>
                    ) : previewUrl ? (
                      <video
                        ref={videoRef}
                        src={previewUrl}
                        className="w-full h-full object-contain"
                        onClick={togglePlayPause}
                      />
                    ) : (
                      <div className="text-zinc-700 font-mono flex flex-col items-center gap-4 z-10">
                        <div className="w-20 h-20 border-2 border-zinc-800 rounded-full flex items-center justify-center">
                          <Play className="w-8 h-8 fill-current opacity-20" />
                        </div>
                        <p>预览加载失败</p>
                      </div>
                    )}
                </div>

                {/* Controls */}
                <div className="h-16 bg-zinc-900 border-t border-zinc-800 flex items-center px-4 gap-4 select-none">
                    <button onClick={togglePlayPause} className="text-white hover:text-blue-400 transition-colors">
                        {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                    </button>
                    <div className="flex gap-2 text-zinc-500">
                        <button onClick={handleSkipBack} className="hover:text-white transition-colors">
                            <SkipBack className="w-4 h-4" />
                        </button>
                        <button onClick={handleSkipForward} className="hover:text-white transition-colors">
                            <SkipForward className="w-4 h-4" />
                        </button>
                    </div>
                    
                    {/* Timeline Scrubber */}
                    <div 
                        className="flex-1 mx-4 h-1.5 bg-zinc-700 rounded-full relative cursor-pointer group/timeline"
                        onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const x = e.clientX - rect.left;
                            const newPct = Math.max(0, Math.min(1, x / rect.width));
                            handleSeek(newPct * duration);
                        }}
                    >
                        <div 
                            className="absolute top-0 left-0 h-full bg-blue-500 rounded-full relative transition-all duration-100 ease-linear"
                            style={{ width: `${(currentTime / duration) * 100}%` }}
                        >
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow opacity-0 group-hover/timeline:opacity-100 transition-opacity"></div>
                        </div>
                    </div>
                    
                    <span className="font-mono text-xs text-zinc-300 w-32 text-right">
                        {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                </div>
        </div>

        {/* Feedback & Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-32">
            <div className="md:col-span-2 bg-zinc-900 rounded-lg p-3 border border-zinc-800 flex flex-col">
                <label className="text-xs text-zinc-500 mb-2 flex items-center gap-2">
                    <MessageSquare className="w-3 h-3" />
                    导演批注 / 修改意见
                </label>
                <textarea 
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded p-2 text-sm text-white resize-none focus:outline-none focus:border-zinc-600 placeholder-zinc-700"
                    placeholder="例如：第二个镜头的剪辑点早一点..."
                />
            </div>
            
            <div className="flex flex-col gap-3 justify-end">
                <button 
                    onClick={onApprove} 
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-medium flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-900/20"
                >
                    <CheckCircle2 className="w-4 h-4" /> 批准样片
                </button>
                <button 
                    onClick={onReject} 
                    className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded font-medium flex items-center justify-center gap-2 transition-colors border border-zinc-700 hover:border-zinc-600"
                >
                    <RotateCcw className="w-4 h-4" /> 拒绝并重试
                </button>
            </div>
        </div>
    </div>
  );
};

export default ReviewStage;