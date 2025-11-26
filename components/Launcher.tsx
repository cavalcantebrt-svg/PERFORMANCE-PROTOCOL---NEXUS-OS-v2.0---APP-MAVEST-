
import React, { useState } from 'react';
import { Compass, Clapperboard, Cpu, Lock, Plane, BrainCircuit, Star, ChevronRight, Zap, PenTool, Layout } from 'lucide-react';
import { AppView, Language, AppMetadata } from '../types';
import { APPS_METADATA, UI_TEXT } from '../constants';
import { motion } from 'framer-motion';

interface Props {
  onSelectApp: (appId: AppView) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  unlockedApps: AppView[];
  completedApps: AppView[];
  onAction: (action: 'MINI_CANVAS' | 'TACTICAL_BOARD') => void;
}

export const Launcher: React.FC<Props> = ({ onSelectApp, language, unlockedApps, completedApps, onAction }) => {
  const t = UI_TEXT[language];
  const [showQuickActions, setShowQuickActions] = useState(false);

  const getIcon = (iconName: string, size: number) => {
    switch (iconName) {
      case 'Compass': return <Compass size={size} strokeWidth={1.5} />;
      case 'Clapperboard': return <Clapperboard size={size} strokeWidth={1.5} />;
      case 'Plane': return <Plane size={size} strokeWidth={1.5} />;
      case 'BrainCircuit': return <BrainCircuit size={size} strokeWidth={1.5} />;
      case 'Cpu': return <Cpu size={size} strokeWidth={1.5} />;
      default: return <Cpu size={size} strokeWidth={1.5} />;
    }
  };

  // Helper to determine status based on App state
  const getStatus = (app: AppMetadata) => {
    if (app.id === 'LAUNCHER') return 'hidden';
    if (completedApps.includes(app.id)) return 'completed';
    if (unlockedApps.includes(app.id)) return 'active';
    return 'locked';
  };

  const apps = APPS_METADATA.filter(app => app.id !== 'LAUNCHER');

  // SVG Path Calculation
  // We want a winding path going down.
  const pathPoints = apps.map((_, index) => {
    let xPos = 50;
    // Smoother zig-zag
    if (index === 1) xPos = 25; // Left
    if (index === 2) xPos = 75; // Right
    if (index === 3) xPos = 25; // Left
    if (index === 4) xPos = 50; // Center

    return { x: xPos, y: 10 + (index * 20) };
  });

  return (
    <div className="flex flex-col h-full bg-slate-950 overflow-y-auto relative no-scrollbar">
      {/* Dynamic Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(20,20,20,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(20,20,20,0.5)_1px,transparent_1px)] bg-[size:40px_40px] z-0 pointer-events-none"></div>

      {/* Header */}
      <div className="sticky top-0 z-20 flex justify-between p-4 bg-slate-950/90 backdrop-blur-md border-b border-slate-900 shadow-xl">
        <div className="flex flex-col">
            <span className="text-amber-500 font-mono text-[10px] tracking-[0.2em] font-black uppercase">PROTOCOL MAP</span>
            <span className="text-white font-black uppercase tracking-tight text-lg">MISSION CONTROL</span>
        </div>
        <div className="flex items-center gap-2 border border-slate-800 px-3 py-1 bg-black rounded-full">
          <span className="text-[10px] font-black text-slate-500 tracking-wider">MARKET:</span>
          <span className="text-[10px] font-black text-amber-500">{language.toUpperCase()}</span>
        </div>
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center py-12 px-4 max-w-md mx-auto w-full">
        
        {/* The Path SVG */}
        <svg className="absolute top-0 left-0 w-full h-full pointer-events-none z-0 overflow-visible" style={{ minHeight: '800px' }}>
          {/* Dashed background line */}
          <path
            d={`M ${pathPoints.map(p => `${p.x}% ${p.y}%`).join(' L ')}`}
            fill="none"
            stroke="#1e293b" // slate-800
            strokeWidth="8"
            strokeDasharray="12 12"
            strokeLinecap="round"
          />
          {/* Solid Progress Line */}
           <path
            d={`M ${pathPoints.slice(0, Math.max(1, unlockedApps.length)).map(p => `${p.x}% ${p.y}%`).join(' L ')}`}
            fill="none"
            stroke="#f59e0b" // amber-500
            strokeWidth="4"
            strokeLinecap="round"
            className="drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]"
          />
        </svg>

        {/* Nodes */}
        <div className="w-full relative h-[800px]">
            {apps.map((app, index) => {
                const status = getStatus(app);
                const pos = pathPoints[index];
                
                return (
                    <div 
                        key={app.id}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group"
                        style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    >
                        {/* The Node Button */}
                        <motion.button
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={status !== 'locked' ? { scale: 1.1 } : {}}
                            whileTap={status !== 'locked' ? { scale: 0.95 } : {}}
                            onClick={() => {
                                if (status !== 'locked') onSelectApp(app.id);
                            }}
                            className={`
                                relative w-24 h-24 rounded-3xl flex items-center justify-center border-4 shadow-2xl transition-all duration-300
                                ${status === 'locked' ? 'bg-slate-900 border-slate-800 grayscale cursor-not-allowed' : ''}
                                ${status === 'active' ? 'bg-amber-500 border-white text-black animate-bounce-slow shadow-[0_0_50px_rgba(245,158,11,0.6)] cursor-pointer' : ''}
                                ${status === 'completed' ? 'bg-amber-400 border-amber-600 text-black cursor-pointer' : ''}
                            `}
                        >
                             {status === 'active' && (
                                <div className="absolute -inset-4 border-2 border-amber-500 rounded-3xl animate-ping opacity-30"></div>
                             )}

                            <div className="relative z-10">
                                {status === 'locked' ? <Lock size={32} className="text-slate-600" /> : getIcon(app.icon, 40)}
                            </div>

                            {status === 'completed' && (
                                <div className="absolute -top-6 -right-6 bg-yellow-300 p-2 rounded-full border-4 border-slate-950 shadow-lg animate-bounce">
                                    <Star size={16} fill="black" />
                                </div>
                            )}
                        </motion.button>

                        {/* Stars Rating */}
                        {status === 'completed' && (
                            <div className="absolute -bottom-8 flex gap-1 bg-black/80 px-2 py-1 rounded-full border border-slate-800 backdrop-blur-sm">
                                <Star size={12} className="fill-amber-500 text-amber-500" />
                                <Star size={12} className="fill-amber-500 text-amber-500" />
                                <Star size={12} className="fill-amber-500 text-amber-500" />
                            </div>
                        )}

                        {/* App Label */}
                        <div className={`mt-4 bg-black/90 px-4 py-2 rounded-lg border border-slate-800 backdrop-blur-md text-center min-w-[140px] transition-all duration-300 ${status === 'active' ? 'scale-110 border-amber-500' : ''}`}>
                            <div className="text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-1">PHASE 0{index}</div>
                            <div className={`text-xs font-black uppercase tracking-tight ${status === 'locked' ? 'text-slate-600' : 'text-white'}`}>
                                {app.name}
                            </div>
                        </div>

                        {status === 'active' && (
                             <div className="absolute -right-24 top-8 bg-white text-black px-3 py-1 rounded-md font-black text-[10px] uppercase tracking-widest animate-pulse flex items-center gap-1 shadow-lg pointer-events-none z-20">
                                START <ChevronRight size={10} />
                                <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-2 h-2 bg-white rotate-45"></div>
                             </div>
                        )}
                    </div>
                );
            })}
        </div>
      </div>

      {/* Floating Quick Actions Widget */}
      <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2">
         {showQuickActions && (
            <div className="flex flex-col gap-2 animate-in slide-in-from-bottom-5 fade-in duration-300 mb-2">
                <button onClick={() => onAction('MINI_CANVAS')} className="bg-black border border-slate-800 text-white p-3 rounded-xl shadow-xl flex items-center gap-3 hover:bg-slate-900 transition-colors">
                    <span className="text-[10px] font-bold uppercase tracking-widest">MINI CANVAS</span>
                    <PenTool size={16} className="text-amber-500" />
                </button>
                <button onClick={() => onAction('TACTICAL_BOARD')} className="bg-black border border-slate-800 text-white p-3 rounded-xl shadow-xl flex items-center gap-3 hover:bg-slate-900 transition-colors">
                    <span className="text-[10px] font-bold uppercase tracking-widest">TACTICAL BOARD</span>
                    <Layout size={16} className="text-amber-500" />
                </button>
            </div>
         )}
         <button 
            onClick={() => setShowQuickActions(!showQuickActions)}
            className="bg-amber-500 hover:bg-amber-400 text-black p-4 rounded-full shadow-[0_0_30px_rgba(245,158,11,0.4)] transition-all hover:scale-105 active:scale-95"
         >
            <Zap size={24} className={showQuickActions ? 'rotate-45 transition-transform' : 'transition-transform'} strokeWidth={3} />
         </button>
      </div>
    </div>
  );
};
