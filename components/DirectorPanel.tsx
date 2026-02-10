import React, { useState } from 'react';
import { Shotcard, DirectorResult } from '../types';
import { generateDirectorResult } from '../services/geminiService';
import { STYLE_PRESETS } from '../constants';
import { Sparkles, FileJson, Wand2, BookOpen, ListVideo, Layers } from 'lucide-react';

interface DirectorPanelProps {
  shotcards: Shotcard[];
  onResultGenerated: (result: DirectorResult) => void;
  result: DirectorResult | null;
}

const DirectorPanel: React.FC<DirectorPanelProps> = ({ shotcards, onResultGenerated, result }) => {
  const [prompt, setPrompt] = useState("快节奏，充满活力的科技产品发布预告片。重点展示兴奋感和幕后团队。");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'story' | 'outline' | 'dsl'>('dsl');

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      // Use the updated service to get the full result
      const generatedResult = await generateDirectorResult(shotcards, prompt);
      onResultGenerated(generatedResult);
      // Auto-switch to Story tab to show the "Director's thought process" first
      setActiveTab('story');
    } catch (e: any) {
      const errorMessage = e.message || "生成失败，请重试";
      setError(errorMessage);
      console.error('Director generation error:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-200px)]">
      {/* Left: Input */}
      <div className="flex flex-col gap-4">
        <div className="bg-zinc-900 p-5 rounded-lg border border-zinc-800 flex-1 flex flex-col">
          <h3 className="text-lg font-medium text-white mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            导演构想 (Director's Vision)
          </h3>
          <p className="text-sm text-zinc-400 mb-4">
            描述你想要的剪辑风格、节奏和情感基调。AI 导演将生成叙事结构和剪辑表。
          </p>
          
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full flex-1 bg-zinc-950 border border-zinc-700 rounded-md p-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none leading-relaxed"
            placeholder="例如：悲伤的，慢动作，黑白美学..."
          />

          <div className="mt-4">
              <label className="text-xs text-zinc-500 mb-2 block">快速预设风格:</label>
              <div className="flex flex-wrap gap-2">
                  {STYLE_PRESETS.map((preset, idx) => (
                      <button 
                        key={idx}
                        onClick={() => setPrompt(preset)}
                        className="text-xs px-3 py-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors border border-zinc-700 hover:border-zinc-500"
                      >
                        {preset}
                      </button>
                  ))}
              </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-zinc-800 pt-4">
            <span className="text-xs text-zinc-500">{shotcards.length} 个可用 Shotcards</span>
            <button
              onClick={handleGenerate}
              disabled={loading}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-md font-medium text-sm transition-all
                ${loading 
                  ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white shadow-lg shadow-purple-900/20'
                }`}
            >
              {loading ? (
                <>
                  <Wand2 className="w-4 h-4 animate-spin" /> 思考中...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> 生成 Story & DSL
                </>
              )}
            </button>
          </div>
          {error && (
            <div className="mt-3 p-3 bg-red-900/20 border border-red-900/50 rounded text-red-200 text-sm">
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Right: Output (Multi-tab) */}
      <div className="flex flex-col bg-zinc-900 rounded-lg border border-zinc-800 overflow-hidden">
        {/* Tabs Header */}
        <div className="flex border-b border-zinc-800 bg-zinc-950/50">
            <button
                onClick={() => setActiveTab('story')}
                className={`flex-1 py-3 text-xs font-medium flex items-center justify-center gap-2 transition-colors border-b-2
                    ${activeTab === 'story' ? 'text-white border-purple-500 bg-zinc-800/50' : 'text-zinc-500 border-transparent hover:text-zinc-300'}`}
            >
                <BookOpen className="w-3 h-3" /> 导演报告 (Story)
            </button>
            <button
                onClick={() => setActiveTab('outline')}
                className={`flex-1 py-3 text-xs font-medium flex items-center justify-center gap-2 transition-colors border-b-2
                    ${activeTab === 'outline' ? 'text-white border-blue-500 bg-zinc-800/50' : 'text-zinc-500 border-transparent hover:text-zinc-300'}`}
            >
                <ListVideo className="w-3 h-3" /> 脚本大纲 (Script)
            </button>
            <button
                onClick={() => setActiveTab('dsl')}
                className={`flex-1 py-3 text-xs font-medium flex items-center justify-center gap-2 transition-colors border-b-2
                    ${activeTab === 'dsl' ? 'text-white border-emerald-500 bg-zinc-800/50' : 'text-zinc-500 border-transparent hover:text-zinc-300'}`}
            >
                <Layers className="w-3 h-3" /> 执行 DSL
            </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-zinc-950/50 relative">
            {!result ? (
                 <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-600 gap-4">
                    <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center">
                        <FileJson className="w-8 h-8 opacity-20" />
                    </div>
                    <p className="text-sm">等待 AI 生成结果...</p>
                 </div>
            ) : (
                <>
                {activeTab === 'story' && (
                    <div className="p-6 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="bg-zinc-900/50 p-4 rounded border border-zinc-800/50">
                            <h4 className="text-purple-400 text-xs font-bold uppercase mb-2 tracking-wider">Story Result</h4>
                            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{result.storyAnalysis}</p>
                        </div>
                    </div>
                )}

                {activeTab === 'outline' && (
                    <div className="p-6 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <h4 className="text-blue-400 text-xs font-bold uppercase mb-2 tracking-wider px-1">Script Outline</h4>
                        <div className="space-y-2">
                            {result.scriptOutline.map((section, idx) => (
                                <div key={idx} className="flex gap-4 p-3 bg-zinc-900 border border-zinc-800 rounded hover:border-zinc-700 transition-colors">
                                    <div className="w-8 text-center text-xs font-mono text-zinc-600 pt-0.5">{idx + 1}</div>
                                    <div className="flex-1">
                                        <div className="flex justify-between mb-1">
                                            <span className="text-sm font-bold text-zinc-200">{section.scene}</span>
                                            <span className="text-xs text-zinc-500 font-mono">{section.estimatedDuration}s</span>
                                        </div>
                                        <p className="text-xs text-zinc-400">{section.content}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'dsl' && (
                    <div className="p-4 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center justify-between mb-4 bg-zinc-900 p-4 rounded-lg border border-zinc-800">
                            <div>
                                <h4 className="text-white font-bold text-lg">{result.dsl.title}</h4>
                                <p className="text-xs text-zinc-400 mt-1">{result.dsl.style}</p>
                            </div>
                            <div className="text-right pl-4 border-l border-zinc-700">
                                <div className="text-xl font-mono text-emerald-400 font-bold">{result.dsl.totalDuration}s</div>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider">总时长</p>
                            </div>
                        </div>

                        <div className="space-y-3 relative">
                            <div className="absolute left-4 top-0 bottom-0 w-px bg-zinc-800"></div>
                            {result.dsl.sequence.map((clip, idx) => (
                                <div key={idx} className="relative pl-8">
                                    <div className="absolute left-2 top-3 w-4 h-4 rounded-full bg-zinc-800 border-2 border-zinc-950 z-10"></div>
                                    <div className="bg-zinc-900 hover:bg-zinc-800 transition-colors p-3 rounded border border-zinc-800 flex gap-4 group">
                                        <div className="flex-shrink-0 flex flex-col items-center justify-center w-10 bg-zinc-950 rounded text-xs text-zinc-500 font-mono border border-zinc-800 group-hover:border-zinc-700">
                                            {idx + 1}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="text-sm font-bold text-zinc-200 font-mono">{clip.shotId}</span>
                                                <span className="text-xs text-emerald-400 font-mono bg-emerald-400/10 px-1.5 py-0.5 rounded">{clip.duration}s</span>
                                            </div>
                                            <p className="text-xs text-zinc-400 leading-relaxed">{clip.reasoning}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                </>
            )}
        </div>
      </div>
    </div>
  );
};

export default DirectorPanel;
