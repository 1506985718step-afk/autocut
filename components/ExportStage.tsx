import React, { useState } from 'react';
import { Download, FileVideo, HardDrive, Share2 } from 'lucide-react';

const ExportStage: React.FC = () => {
  const [format, setFormat] = useState('mp4');
  const [codec, setCodec] = useState('h264');

  return (
    <div className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto">
        <div className="w-full bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
            <div className="bg-zinc-800/50 p-8 text-center border-b border-zinc-800">
                <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
                    <Download className="w-10 h-10 text-emerald-500" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">导出完成</h2>
                <p className="text-zinc-400">您的视频已渲染成功并准备好交付。</p>
            </div>

            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <h3 className="text-sm font-medium text-zinc-300 uppercase tracking-wider">文件详情</h3>
                    <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800 space-y-3">
                        <div className="flex justify-between text-sm">
                            <span className="text-zinc-500 flex items-center gap-2"><FileVideo className="w-4 h-4"/> 文件名</span>
                            <span className="text-zinc-200 font-mono">AutoCut_Final_v1.{format}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-zinc-500 flex items-center gap-2"><HardDrive className="w-4 h-4"/> 大小</span>
                            <span className="text-zinc-200 font-mono">45.2 MB</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-zinc-500">编码格式</span>
                            <span className="text-zinc-200 font-mono uppercase">{codec}</span>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-sm font-medium text-zinc-300 uppercase tracking-wider">导出设置</h3>
                    <div className="space-y-3">
                        <div className="flex gap-2">
                             {['mp4', 'mov', 'mxf'].map(ext => (
                                 <button
                                    key={ext}
                                    onClick={() => setFormat(ext)}
                                    className={`flex-1 py-2 text-xs font-mono uppercase rounded border transition-colors ${
                                        format === ext 
                                        ? 'bg-blue-600 border-blue-500 text-white' 
                                        : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'
                                    }`}
                                 >
                                     {ext}
                                 </button>
                             ))}
                        </div>
                         <div className="flex gap-2">
                             {['h264', 'prores', 'dnxhr'].map(c => (
                                 <button
                                    key={c}
                                    onClick={() => setCodec(c)}
                                    className={`flex-1 py-2 text-xs font-mono uppercase rounded border transition-colors ${
                                        codec === c
                                        ? 'bg-purple-600 border-purple-500 text-white' 
                                        : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700'
                                    }`}
                                 >
                                     {c}
                                 </button>
                             ))}
                        </div>
                    </div>
                    <button className="w-full py-3 bg-white text-black hover:bg-zinc-200 rounded font-bold text-sm flex items-center justify-center gap-2 transition-colors mt-4">
                        <Download className="w-4 h-4" /> 下载文件
                    </button>
                     <button className="w-full py-3 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 rounded font-bold text-sm flex items-center justify-center gap-2 transition-colors">
                        <Share2 className="w-4 h-4" /> 分享链接
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default ExportStage;
