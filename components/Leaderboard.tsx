
import React from 'react';
import { LeaderboardEntry } from '../types';
import { Trophy, ShieldCheck, Crown } from 'lucide-react';

interface Props {
  data: LeaderboardEntry[];
  onClose: () => void;
}

export const Leaderboard: React.FC<Props> = ({ data, onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 animate-in zoom-in-95 duration-200">
      <div className="bg-slate-950 border-2 border-slate-800 w-full max-w-md shadow-[0_0_50px_rgba(245,158,11,0.2)] rounded-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="bg-black p-6 border-b border-slate-900 text-center relative">
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>
           <Trophy size={48} className="text-amber-500 mx-auto mb-3" />
           <h2 className="text-2xl font-black text-white uppercase tracking-tighter">GLOBAL RANKING</h2>
           <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Digital Entrepreneurs League</p>
           
           <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white">✕</button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {data.sort((a,b) => b.xp - a.xp).map((entry, index) => (
                <div 
                    key={entry.id} 
                    className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                        entry.isUser 
                        ? 'bg-amber-500/10 border-amber-500 shadow-lg' 
                        : 'bg-slate-900 border-slate-800 opacity-80'
                    }`}
                >
                    <div className={`font-black text-xl w-8 text-center ${index < 3 ? 'text-amber-500' : 'text-slate-600'}`}>
                        {index + 1}
                    </div>
                    
                    <div className="relative">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black border-2 ${
                             entry.isUser ? 'bg-amber-500 text-black border-white' : 'bg-slate-800 text-white border-slate-700'
                        }`}>
                            {entry.avatar}
                        </div>
                        {index === 0 && <Crown size={12} className="absolute -top-2 -right-1 text-yellow-400 fill-yellow-400 animate-bounce" />}
                    </div>
                    
                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                            <span className={`font-bold uppercase text-sm ${entry.isUser ? 'text-white' : 'text-slate-300'}`}>
                                {entry.name} {entry.isUser && "(YOU)"}
                            </span>
                            {entry.isUser && <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>}
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">{entry.role}</span>
                    </div>
                    
                    <div className="text-right">
                        <div className="text-amber-500 font-black font-mono">{entry.xp}</div>
                        <div className="text-[8px] text-slate-600 font-bold">XP</div>
                    </div>
                </div>
            ))}
        </div>
        
        {/* Footer */}
        <div className="p-4 bg-black border-t border-slate-900 text-center">
            <p className="text-[10px] text-slate-600 uppercase tracking-widest">Top 3 Get Exclusive Alpha Access</p>
        </div>
      </div>
    </div>
  );
};
