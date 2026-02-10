import React, { useState } from 'react';
import { Shotcard } from '../types';
import { Tag, MessageSquare, GripVertical } from 'lucide-react';

interface ShotCardGridProps {
  shotcards: Shotcard[];
  onReorder?: (newOrder: Shotcard[]) => void;
  draggable?: boolean;
}

const ShotCardGrid: React.FC<ShotCardGridProps> = ({ shotcards, onReorder, draggable = false }) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, shotId: string) => {
    setDraggedId(shotId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, shotId: string) => {
    e.preventDefault();
    setDragOverId(shotId);
  };

  const handleDragEnd = () => {
    if (draggedId && dragOverId && draggedId !== dragOverId && onReorder) {
      const draggedIndex = shotcards.findIndex(s => s.id === draggedId);
      const targetIndex = shotcards.findIndex(s => s.id === dragOverId);
      
      const newOrder = [...shotcards];
      const [removed] = newOrder.splice(draggedIndex, 1);
      newOrder.splice(targetIndex, 0, removed);
      
      onReorder(newOrder);
    }
    setDraggedId(null);
    setDragOverId(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {shotcards.map((shot) => (
        <div 
          key={shot.id} 
          draggable={draggable}
          onDragStart={(e) => handleDragStart(e, shot.id)}
          onDragOver={(e) => handleDragOver(e, shot.id)}
          onDragEnd={handleDragEnd}
          className={`group bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden hover:border-zinc-600 transition-all ${
            draggable ? 'cursor-move' : ''
          } ${draggedId === shot.id ? 'opacity-50 scale-95' : ''} ${
            dragOverId === shot.id ? 'border-blue-500 scale-105' : ''
          }`}
        >
          <div className="relative aspect-video bg-black">
            <img src={shot.thumbnail} alt={shot.description} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
            <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm text-white text-xs px-2 py-0.5 rounded font-mono">
              {shot.id}
            </div>
            {draggable && (
              <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm text-zinc-400 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                <GripVertical className="w-4 h-4" />
              </div>
            )}
          </div>
          <div className="p-3 space-y-3">
            <div className="flex items-start gap-2 text-xs text-zinc-300">
              <Tag className="w-3 h-3 mt-0.5 text-purple-400 shrink-0" />
              <p className="line-clamp-2 leading-relaxed">{shot.description}</p>
            </div>
            <div className="flex items-start gap-2 text-xs text-zinc-400 bg-zinc-950/50 p-2 rounded">
              <MessageSquare className="w-3 h-3 mt-0.5 text-emerald-400 shrink-0" />
              <p className="italic line-clamp-2">"{shot.asrText}"</p>
            </div>
            <div className="text-[10px] text-zinc-600 font-mono text-right">
               {shot.startTime} - {shot.endTime}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ShotCardGrid;
