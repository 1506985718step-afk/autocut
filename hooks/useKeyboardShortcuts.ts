import { useEffect, useCallback } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  action: () => void;
  description: string;
}

export const useKeyboardShortcuts = (shortcuts: KeyboardShortcut[], enabled: boolean = true) => {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    for (const shortcut of shortcuts) {
      const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
      const ctrlMatch = shortcut.ctrl ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey;
      const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey;
      const altMatch = shortcut.alt ? event.altKey : !event.altKey;

      if (keyMatch && ctrlMatch && shiftMatch && altMatch) {
        event.preventDefault();
        shortcut.action();
        break;
      }
    }
  }, [shortcuts, enabled]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
};

// Common shortcuts
export const SHORTCUTS = {
  SAVE: { key: 's', ctrl: true, description: '保存项目' },
  UNDO: { key: 'z', ctrl: true, description: '撤销' },
  REDO: { key: 'z', ctrl: true, shift: true, description: '重做' },
  NEXT_STAGE: { key: 'ArrowRight', ctrl: true, description: '下一阶段' },
  PREV_STAGE: { key: 'ArrowLeft', ctrl: true, description: '上一阶段' },
  PLAY_PAUSE: { key: ' ', description: '播放/暂停' },
  EXPORT: { key: 'e', ctrl: true, description: '导出项目' },
  HELP: { key: '?', shift: true, description: '显示帮助' },
};
