
import React, { useRef, useState, useEffect } from 'react';
import { X, Type, Square, Download, Trash2, Palette, MousePointer2 } from 'lucide-react';

interface Props {
  onClose: () => void;
}

interface CanvasElement {
  id: string;
  type: 'TEXT' | 'RECT';
  x: number;
  y: number;
  text?: string;
  color: string;
  width?: number;
  height?: number;
}

export const MiniCanvas: React.FC<Props> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [bgColor, setBgColor] = useState('#000000');
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Draw Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear & Background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid (Tactical Look)
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= canvas.width; x += 40) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
    }
    for (let y = 0; y <= canvas.height; y += 40) {
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
    }
    ctx.stroke();

    // Elements
    elements.forEach(el => {
      if (el.type === 'RECT') {
        ctx.fillStyle = el.color;
        ctx.fillRect(el.x, el.y, el.width || 100, el.height || 100);
        if (selectedId === el.id) {
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.strokeRect(el.x - 2, el.y - 2, (el.width || 100) + 4, (el.height || 100) + 4);
        }
      } else if (el.type === 'TEXT') {
        ctx.font = 'bold 24px monospace';
        ctx.fillStyle = el.color;
        ctx.fillText(el.text || '', el.x, el.y);
        if (selectedId === el.id) {
          const metrics = ctx.measureText(el.text || '');
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1;
          ctx.strokeRect(el.x - 5, el.y - 24, metrics.width + 10, 30);
        }
      }
    });
  }, [elements, bgColor, selectedId]);

  const addText = () => {
    const newEl: CanvasElement = {
      id: Date.now().toString(),
      type: 'TEXT',
      x: 150,
      y: 150,
      text: 'HELLO WORLD',
      color: '#ffffff'
    };
    setElements([...elements, newEl]);
    setSelectedId(newEl.id);
  };

  const addRect = () => {
    const newEl: CanvasElement = {
      id: Date.now().toString(),
      type: 'RECT',
      x: 100,
      y: 100,
      width: 120,
      height: 120,
      color: '#f59e0b'
    };
    setElements([...elements, newEl]);
    setSelectedId(newEl.id);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'mave-design.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  const deleteSelected = () => {
    if (selectedId) {
      setElements(elements.filter(e => e.id !== selectedId));
      setSelectedId(null);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Simple hit detection (reverse order for z-index)
    for (let i = elements.length - 1; i >= 0; i--) {
      const el = elements[i];
      let hit = false;
      if (el.type === 'RECT') {
        if (x >= el.x && x <= el.x + (el.width || 0) && y >= el.y && y <= el.y + (el.height || 0)) {
          hit = true;
        }
      } else if (el.type === 'TEXT') {
        // Approximate text hit
        if (x >= el.x && x <= el.x + 150 && y >= el.y - 24 && y <= el.y + 5) {
          hit = true;
        }
      }

      if (hit) {
        setSelectedId(el.id);
        setIsDragging(true);
        setDragOffset({ x: x - el.x, y: y - el.y });
        return;
      }
    }
    // Deselect if clicked empty
    setSelectedId(null);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !selectedId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setElements(prev => prev.map(el => 
      el.id === selectedId ? { ...el, x: x - dragOffset.x, y: y - dragOffset.y } : el
    ));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const updateSelectedText = (text: string) => {
    setElements(prev => prev.map(el => el.id === selectedId ? { ...el, text } : el));
  };

  const updateSelectedColor = (color: string) => {
    setElements(prev => prev.map(el => el.id === selectedId ? { ...el, color } : el));
  };

  const selectedElement = elements.find(e => e.id === selectedId);

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 animate-in zoom-in-95 duration-200">
      <div className="bg-slate-950 border-2 border-slate-800 w-full max-w-4xl rounded-2xl overflow-hidden flex flex-col shadow-2xl h-[80vh]">
        
        {/* Toolbar Top */}
        <div className="bg-black p-4 border-b border-slate-900 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="text-amber-500 font-black text-xs uppercase tracking-widest border border-amber-500/20 bg-amber-500/10 px-3 py-1">
              MINI CANVAS v1.0
            </div>
            <div className="h-6 w-px bg-slate-800"></div>
            <button onClick={addText} className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-white flex flex-col items-center gap-1">
              <Type size={18} />
              <span className="text-[8px] font-bold">TEXT</span>
            </button>
            <button onClick={addRect} className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-white flex flex-col items-center gap-1">
              <Square size={18} />
              <span className="text-[8px] font-bold">BOX</span>
            </button>
          </div>
          
          <div className="flex items-center gap-4">
             <button onClick={handleDownload} className="bg-amber-500 hover:bg-amber-400 text-black px-4 py-2 rounded font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                <Download size={14} /> EXPORT
             </button>
             <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded text-slate-500 hover:text-white">
               <X size={20} />
             </button>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 bg-slate-900 relative overflow-hidden flex items-center justify-center">
           <canvas 
             ref={canvasRef} 
             width={800} 
             height={600} 
             className="bg-black shadow-xl cursor-crosshair"
             onMouseDown={handleMouseDown}
             onMouseMove={handleMouseMove}
             onMouseUp={handleMouseUp}
             onMouseLeave={handleMouseUp}
           />
        </div>

        {/* Properties Bar */}
        <div className="bg-black p-4 border-t border-slate-900 flex items-center gap-6 h-20">
           {selectedElement ? (
             <>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">COLOR</span>
                    <div className="flex gap-1">
                        {['#ffffff', '#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#000000'].map(c => (
                            <button 
                                key={c} 
                                onClick={() => updateSelectedColor(c)}
                                className={`w-6 h-6 rounded border ${selectedElement.color === c ? 'border-white scale-110' : 'border-slate-700'}`}
                                style={{ backgroundColor: c }}
                            />
                        ))}
                    </div>
                </div>
                
                {selectedElement.type === 'TEXT' && (
                    <div className="flex items-center gap-2 flex-1">
                        <span className="text-xs font-bold text-slate-500">CONTENT</span>
                        <input 
                            type="text" 
                            value={selectedElement.text} 
                            onChange={(e) => updateSelectedText(e.target.value)}
                            className="bg-slate-900 border border-slate-800 text-white px-3 py-1 rounded text-sm w-full focus:border-amber-500 outline-none"
                        />
                    </div>
                )}

                <button onClick={deleteSelected} className="ml-auto text-red-500 hover:text-red-400 flex items-center gap-2 text-xs font-bold uppercase">
                    <Trash2 size={14} /> DELETE
                </button>
             </>
           ) : (
             <div className="text-slate-600 text-xs font-mono uppercase tracking-widest flex items-center gap-2">
                <MousePointer2 size={14} /> SELECT AN ELEMENT TO EDIT
             </div>
           )}
        </div>
      </div>
    </div>
  );
};
