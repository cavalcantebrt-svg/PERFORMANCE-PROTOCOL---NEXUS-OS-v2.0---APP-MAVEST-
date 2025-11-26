import React, { useState, useEffect } from 'react';
import { BingoItem, Language, Competitor } from '../types';
import { BINGO_ITEMS, UI_TEXT } from '../constants';
import { CheckSquare, Square, Search, Eye, Lock, Radar, Loader2, Globe } from 'lucide-react';
import { generateCompetitorProfile, generateAdaptiveBingo } from '../services/geminiService';

interface Props {
  onComplete: (items: BingoItem[]) => void;
  language: Language;
  niche: string | null;
}

export const MarketBingo: React.FC<Props> = ({ onComplete, language, niche }) => {
  // Initially null items, will load default or wait for adapt
  const [items, setItems] = useState<BingoItem[]>(BINGO_ITEMS);
  const [competitors, setCompetitors] = useState<Competitor[]>([
    { id: 1, name: "UNKNOWN ENTITY", description: "DATA ENCRYPTED", url: "---", isRevealed: false, isLoading: false },
    { id: 2, name: "UNKNOWN ENTITY", description: "DATA ENCRYPTED", url: "---", isRevealed: false, isLoading: false },
    { id: 3, name: "UNKNOWN ENTITY", description: "DATA ENCRYPTED", url: "---", isRevealed: false, isLoading: false },
  ]);
  const [isAdaptingMatrix, setIsAdaptingMatrix] = useState(false);
  const [matrixAdapted, setMatrixAdapted] = useState(false);
  
  const t = UI_TEXT[language];

  // Effect: When all 3 are revealed, trigger Bingo Adaptation
  useEffect(() => {
    const allRevealed = competitors.every(c => c.isRevealed);
    if (allRevealed && !matrixAdapted && !isAdaptingMatrix) {
      adaptMatrix();
    }
  }, [competitors]);

  const adaptMatrix = async () => {
    if (!niche) return;
    setIsAdaptingMatrix(true);
    try {
      const adaptiveItems = await generateAdaptiveBingo(niche, language);
      setItems(adaptiveItems);
      setMatrixAdapted(true);
    } catch (e) {
      console.error("Failed to adapt matrix", e);
    } finally {
      setIsAdaptingMatrix(false);
    }
  };

  const handleScan = async (id: number) => {
    const comp = competitors.find(c => c.id === id);
    if (comp?.isRevealed || comp?.isLoading) return;

    // Set loading
    setCompetitors(prev => prev.map(c => c.id === id ? { ...c, isLoading: true } : c));

    try {
      const profile = await generateCompetitorProfile(niche || "General Business", id, language);
      setCompetitors(prev => prev.map(c => c.id === id ? profile : c));
    } catch (e) {
      console.error(e);
      setCompetitors(prev => prev.map(c => c.id === id ? { ...c, isLoading: false } : c));
    }
  };

  const toggleItem = (id: number) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto p-6 md:p-12 overflow-y-auto bg-slate-950">
      <div className="mb-10 border-b-2 border-slate-900 pb-8 flex justify-between items-end">
        <div>
            <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-3">{t.marketCompass}</h2>
            <div className="flex items-center gap-3 text-amber-500">
                <Eye size={16} />
                <p className="font-mono text-xs tracking-[0.2em] font-bold uppercase">
                {t.marketDesc}
                </p>
            </div>
        </div>
        <Lock className="text-slate-800 w-12 h-12" strokeWidth={1} />
      </div>

      {/* Competitors Scanner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {competitors.map((comp) => (
          <div 
            key={comp.id} 
            onClick={() => handleScan(comp.id)}
            className={`
                p-6 border transition-all cursor-pointer group relative overflow-hidden flex flex-col h-48
                ${comp.isRevealed 
                    ? 'bg-black border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.1)]' 
                    : 'bg-black border-slate-800 hover:border-slate-600'}
            `}
          >
             {/* Progress Bar Top */}
             <div className={`absolute top-0 left-0 h-1 transition-all duration-1000 ${comp.isLoading ? 'w-full bg-amber-500 animate-pulse' : comp.isRevealed ? 'w-full bg-amber-500' : 'w-0 bg-slate-800'}`}></div>
             
             <div className="flex justify-between items-start mb-4 relative z-10">
                <div className={`text-[10px] font-black uppercase tracking-widest ${comp.isRevealed ? 'text-amber-500' : 'text-slate-600'}`}>
                    {t.competitor} 0{comp.id}
                </div>
                {comp.isLoading ? (
                    <Loader2 className="animate-spin text-amber-500 w-4 h-4" />
                ) : comp.isRevealed ? (
                    <Radar className="text-amber-500 w-4 h-4 animate-pulse" />
                ) : (
                    <Search className="text-slate-700 group-hover:text-white transition-colors w-4 h-4"/>
                )}
             </div>

             {/* Content */}
             <div className="flex-1 flex flex-col justify-center relative z-10">
                 {comp.isLoading ? (
                     <div className="text-amber-500 font-mono text-xs uppercase tracking-widest animate-pulse">
                         {t.scanningSector}...
                     </div>
                 ) : (
                     <>
                        <div className={`font-bold text-lg mb-2 uppercase tracking-wider leading-tight ${comp.isRevealed ? 'text-white' : 'text-slate-700'}`}>
                            {comp.name}
                        </div>
                        {comp.isRevealed && (
                            <div className="text-xs text-slate-500 mb-2 leading-relaxed">
                                {comp.description}
                            </div>
                        )}
                     </>
                 )}
             </div>

             {/* Footer Action */}
             <div className={`text-[10px] font-bold uppercase tracking-widest inline-flex items-center gap-2 mt-auto relative z-10 transition-colors ${comp.isRevealed ? 'text-green-500' : 'text-amber-500'}`}>
                {comp.isRevealed ? (
                    <>DATA DECRYPTED <Globe size={10} /></>
                ) : (
                    <>{t.visitProfile} <span className="text-xs group-hover:translate-x-1 transition-transform">&rarr;</span></>
                )}
             </div>

             {/* Background Scan Effect */}
             {comp.isLoading && (
                 <div className="absolute inset-0 bg-amber-500/5 animate-[pulse_0.5s_ease-in-out_infinite]"></div>
             )}
          </div>
        ))}
      </div>

      {/* Bingo Grid */}
      <div className="flex items-center justify-between mb-6">
          <h3 className="text-slate-500 text-xs font-bold uppercase tracking-widest">OBSERVATION LOG</h3>
          {isAdaptingMatrix && (
              <div className="flex items-center gap-2 text-amber-500 text-[10px] font-mono font-bold uppercase tracking-widest animate-pulse">
                  <Radar size={12} className="animate-spin" /> ADAPTING MATRIX TO TARGETS...
              </div>
          )}
          {matrixAdapted && !isAdaptingMatrix && (
              <div className="text-green-500 text-[10px] font-mono font-bold uppercase tracking-widest flex items-center gap-2">
                  <CheckSquare size={12} /> MATRIX PERSONALIZED
              </div>
          )}
      </div>

      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-slate-900 mb-12 transition-opacity duration-500 ${isAdaptingMatrix ? 'opacity-50 blur-[2px]' : 'opacity-100'}`}>
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => toggleItem(item.id)}
            disabled={!matrixAdapted && !competitors.every(c => c.isRevealed)} // Optional: Lock until scanned
            className={`p-6 border-r border-b border-slate-900 text-left transition-all duration-200 flex items-start gap-4 group ${
              item.checked 
                ? 'bg-amber-500/10' 
                : 'bg-black hover:bg-slate-900'
            }`}
          >
            {item.checked ? (
               <div className="w-5 h-5 bg-amber-500 flex items-center justify-center shrink-0">
                   <CheckSquare className="w-4 h-4 text-black" />
               </div>
            ) : (
               <div className="w-5 h-5 border border-slate-700 shrink-0 group-hover:border-amber-500 transition-colors"></div>
            )}
            <span className={`text-xs font-bold uppercase tracking-wide leading-relaxed ${item.checked ? 'text-amber-500' : 'text-slate-500 group-hover:text-slate-300'}`}>
                {/* Use dynamic label if available, otherwise fall back to translation */}
                {item.dynamicLabel || (item.label && item.label[language]) || item.label?.['en'] || "LOADING..."}
            </span>
          </button>
        ))}
      </div>

      {/* Overlay if not ready */}
      {(!matrixAdapted && !isAdaptingMatrix && !competitors.every(c => c.isRevealed)) && (
          <div className="text-center text-slate-600 text-[10px] font-mono uppercase tracking-widest mb-4">
              // SCAN ALL TARGETS TO UNLOCK OBSERVATION LOG
          </div>
      )}

      <button
        onClick={() => onComplete(items)}
        disabled={!matrixAdapted}
        className="w-full py-6 bg-white hover:bg-slate-200 text-black font-black uppercase tracking-[0.2em] text-sm transition-all shadow-[0_0_40px_rgba(255,255,255,0.05)] mt-auto disabled:opacity-30 disabled:cursor-not-allowed"
      >
        {t.genReport}
      </button>
    </div>
  );
};