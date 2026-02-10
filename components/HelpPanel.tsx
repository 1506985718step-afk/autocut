import React from 'react';
import { X, Keyboard, Command } from 'lucide-react';

interface HelpPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const HelpPanel: React.FC<HelpPanelProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    { keys: ['Ctrl', 'S'], description: '保存项目' },
    { keys: ['Ctrl', 'Z'], description: '撤销操作' },
    { keys: ['Ctrl', 'Shift', 'Z'], description: '重做操作' },
    { keys: ['Ctrl', '→'], description: '下一阶段' },
    { keys: ['Ctrl', '←'], description: '上一阶段' },
    { keys: ['Ctrl', 'E'], description: '导出项目' },
    { keys: ['Space'], description: '播放/暂停（审阅阶段）' },
    { keys: ['?'], description: '显示此帮助' },
    { keys: ['Esc'], description: '关闭弹窗' },
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-2xl w-full max-h-[80vh] overflow-hidden shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="bg-zinc-800/50 p-6 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Keyboard className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">键盘快捷键</h2>
              <p className="text-xs text-zinc-500 mt-0.5">提高工作效率的快捷操作</p>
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
        <div className="p-6 space-y-3 overflow-y-auto max-h-[60vh]">
          {shortcuts.map((shortcut, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-zinc-950/50 rounded-lg border border-zinc-800/50 hover:border-zinc-700 transition-colors"
            >
              <span className="text-sm text-zinc-300">{shortcut.description}</span>
              <div className="flex items-center gap-1">
                {shortcut.keys.map((key, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <span className="text-zinc-600 text-xs mx-1">+</span>}
                    <kbd className="px-2 py-1 bg-zinc-800 border border-zinc-700 rounded text-xs font-mono text-zinc-300 shadow-sm min-w-[2rem] text-center">
                      {key}
                    </kbd>
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="bg-zinc-950/50 p-4 border-t border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <Command className="w-3 h-3" />
            <span>Mac 用户请使用 Cmd 代替 Ctrl</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors"
          >
            知道了
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpPanel;
