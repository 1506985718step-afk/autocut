import React from 'react';
import { Asset } from '../types';
import { FileVideo, FileAudio, Clock, CheckCircle, Mic2, AlertCircle, Layers } from 'lucide-react';

interface AssetTableProps {
  assets: Asset[];
}

const AssetTable: React.FC<AssetTableProps> = ({ assets }) => {
  const getBadgeColor = (cls: string) => {
    switch (cls) {
      case 'A_ROLL': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'B_ROLL': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'C_ROLL': return 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30';
      default: return 'bg-zinc-800 text-zinc-500';
    }
  };

  const getSyncIcon = (status: string) => {
     if (status === 'SYNCED') return <div className="flex items-center gap-1 text-emerald-500"><Mic2 className="w-3 h-3" /> Synced</div>;
     if (status === 'ORIGINAL') return <span className="text-zinc-600">Original</span>;
     return <div className="flex items-center gap-1 text-amber-500"><AlertCircle className="w-3 h-3" /> Issue</div>;
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden shadow-lg">
      <div className="p-4 border-b border-zinc-800 bg-zinc-800/30 flex justify-between items-center">
         <div>
             <h3 className="text-sm font-medium text-zinc-200">媒体池 (Media Pool)</h3>
             <p className="text-xs text-zinc-500 mt-0.5">assets_manifest.json</p>
         </div>
         <div className="flex gap-2">
            <button className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-1 rounded transition-colors border border-zinc-700">
                去重检查 (Dedup)
            </button>
            <button className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-1 rounded transition-colors border border-zinc-700">
                重新同步 (Re-Sync)
            </button>
         </div>
      </div>
      <table className="w-full text-left text-sm text-zinc-400">
        <thead className="bg-zinc-950 text-zinc-500 uppercase text-xs font-semibold">
          <tr>
            <th className="px-4 py-3 w-10"></th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Filename / Path</th>
            <th className="px-4 py-3">Classification</th>
            <th className="px-4 py-3">Duration</th>
            <th className="px-4 py-3">Audio Sync</th>
            <th className="px-4 py-3 text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/50">
          {assets.map((asset) => (
            <tr key={asset.id} className="hover:bg-zinc-800/50 transition-colors group cursor-default">
              <td className="px-4 py-3 text-center">
                 <div className="w-2 h-2 rounded-full bg-emerald-500/50 group-hover:bg-emerald-400 transition-colors"></div>
              </td>
              <td className="px-4 py-3">
                {asset.type === 'video' ? (
                  <div className="w-8 h-8 rounded bg-blue-500/10 flex items-center justify-center text-blue-400" title="Video">
                      <FileVideo className="w-4 h-4" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded bg-orange-500/10 flex items-center justify-center text-orange-400" title="Audio">
                      <FileAudio className="w-4 h-4" />
                  </div>
                )}
              </td>
              <td className="px-4 py-3">
                  <div className="font-medium text-zinc-300 group-hover:text-white transition-colors">{asset.filename}</div>
                  <div className="text-[10px] text-zinc-600 font-mono truncate max-w-[200px]">{asset.path}</div>
              </td>
              <td className="px-4 py-3">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getBadgeColor(asset.classification)}`}>
                    {asset.classification.replace('_', ' ')}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2 font-mono text-xs">
                    <Clock className="w-3 h-3 text-zinc-600" /> {asset.duration}
                </div>
              </td>
              <td className="px-4 py-3 text-xs font-mono">
                  {getSyncIcon(asset.syncStatus)}
              </td>
              <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2 text-emerald-500 text-xs font-medium">
                      <CheckCircle className="w-3 h-3" /> Online
                  </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="bg-zinc-950 p-2 text-center text-xs text-zinc-600 border-t border-zinc-800">
         显示 {assets.length} 个项目
      </div>
    </div>
  );
};

export default AssetTable;
