import React, { useState } from 'react';
import { Target, Search, Lock, ChevronRight, Radar } from 'lucide-react';
import { NicheOption, Language } from '../types';
import { UI_TEXT } from '../constants';
import { refineNiche } from '../services/geminiService';

interface Props {
  onComplete: (niche: string) => void;
  language: Language;
}

export const NicheRefiner: React.FC<Props> = ({ onComplete, language }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<NicheOption[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const t = UI_TEXT[language];

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const results = await refineNiche(input, language);
      setOptions(results);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
        case 'BROAD': return t.broadPath;
        case 'SEGMENTED': return t.segmentedPath;
        case 'BLUE_OCEAN': return t.blueOcean;
        default: return type;
    }
  };

  return (
    <div className="flex flex-col h-full max-w-xl mx-auto p-6 md:p-12 bg-slate-950 overflow-y-auto">
      {/* Header */}
      <div className="mb-12 border-b-2 border-slate-900 pb-6">
        <div className="flex items-center gap-3 mb-2 text-amber-500">
           <Target size={24} strokeWidth={1.5} className="animate-pulse" />
           <span className="font-mono text-[10px] uppercase tracking-[0.2em] font-black">{t.nicheRefinerTitle}</span>
        </div>
        <h2 className="text-3xl font-black text-white uppercase tracking-tighter leading-none mb-4">
          {input ? (selected ? t.targetLocked : t.selectTarget) : t.nicheRefinerTitle}
        </h2>
        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest leading-relaxed">
          {t.nicheRefinerSubtitle}
        </p>
      </div>

      {!options && (
        <div className="flex flex-col gap-6">
            <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search size={20} className="text-slate-600 group-focus-within:text-amber-500 transition-colors" />
                </div>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
                    placeholder={t.nicheInputPlaceholder}
                    disabled={loading}
                    className="w-full bg-black text-white border-2 border-slate-800 rounded-none pl-12 pr-4 py-6 focus:outline-none focus:border-amber-500 transition-all font-mono text-sm uppercase placeholder-slate-700"
                />
            </div>
            
            <button
                onClick={handleAnalyze}
                disabled={loading || !input.trim()}
                className="w-full py-6 bg-amber-500 hover:bg-amber-400 text-black font-black uppercase tracking-[0.2em] text-sm transition-all shadow-[0_0_30px_rgba(245,158,11,0.2)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
                {loading ? (
                    <>
                        <Radar className="animate-spin" /> {t.scanningSector}
                    </>
                ) : (
                    <>
                        <Target /> {t.analyzeNiche}
                    </>
                )}
            </button>
            
            {loading && (
                <div className="flex justify-center py-12">
                     <div className="relative w-24 h-24">
                        <div className="absolute inset-0 border-4 border-amber-500/20 rounded-full animate-ping"></div>
                        <div className="absolute inset-0 border-t-4 border-amber-500 rounded-full animate-spin"></div>
                     </div>
                </div>
            )}
        </div>
      )}

      {options && !loading && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-500">
            {options.map((opt, idx) => (
                <button
                    key={idx}
                    onClick={() => setSelected(opt.title)}
                    className={`w-full text-left p-6 border-l-4 transition-all group relative overflow-hidden ${
                        selected === opt.title 
                        ? 'bg-amber-500/10 border-amber-500' 
                        : 'bg-black border-slate-800 hover:bg-slate-900'
                    }`}
                >
                    <div className="flex justify-between items-start mb-3 relative z-10">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 ${
                            opt.type === 'BLUE_OCEAN' ? 'bg-amber-500 text-black' : 
                            opt.type === 'SEGMENTED' ? 'bg-slate-800 text-white' : 'bg-slate-900 text-slate-500'
                        }`}>
                            {getTypeLabel(opt.type)}
                        </span>
                        {selected === opt.title && <Lock size={16} className="text-amber-500" />}
                    </div>
                    <h3 className={`text-xl font-bold uppercase mb-2 relative z-10 ${selected === opt.title ? 'text-amber-500' : 'text-white'}`}>
                        {opt.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-mono relative z-10">
                        {opt.description}
                    </p>

                    {/* Blue Ocean Glow */}
                    {opt.type === 'BLUE_OCEAN' && (
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2"></div>
                    )}
                </button>
            ))}

            <button
                onClick={() => selected && onComplete(selected)}
                disabled={!selected}
                className="w-full mt-8 py-6 bg-white hover:bg-slate-200 text-black font-black uppercase tracking-[0.2em] text-sm transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {t.selectTarget} <ChevronRight />
            </button>
        </div>
      )}
    </div>
  );
};