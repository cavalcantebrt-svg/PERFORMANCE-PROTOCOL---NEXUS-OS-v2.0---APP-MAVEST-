import React from 'react';
import { Archetype, Language } from '../types';
import { Target, Shield, Zap, Heart, Key, Star } from 'lucide-react';
import { UI_TEXT, ATTRIBUTE_LABELS } from '../constants';

interface Props {
  archetypes: Archetype[];
  onContinue: () => void;
  language: Language;
}

export const ResultsPreview: React.FC<Props> = ({ archetypes, onContinue, language }) => {
  const t = UI_TEXT[language];

  const getIcon = (nameEn: string) => {
    if (nameEn && nameEn.includes("System")) return <Target className="w-6 h-6 text-black" />;
    if (nameEn && nameEn.includes("Visionary")) return <Zap className="w-6 h-6 text-black" />;
    if (nameEn && nameEn.includes("Analyst")) return <Shield className="w-6 h-6 text-black" />;
    return <Key className="w-6 h-6 text-black" />;
  };

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto p-6 bg-slate-950">
      <div className="border-l-4 border-amber-500 pl-6 mb-10">
          <h2 className="text-4xl font-black text-white uppercase tracking-tighter">{t.identityDecoded}</h2>
          <p className="text-amber-500 font-bold text-xs tracking-[0.2em] mt-2">{t.identityDesc}</p>
      </div>

      <div className="space-y-8 flex-1 overflow-y-auto pr-2 pb-10">
        {archetypes.map((arch, idx) => {
            const name = arch.name[language] || arch.name['en'];
            const description = arch.description[language] || arch.description['en'];
            // Safe fallback for icon check which relies on English keys usually
            const enName = arch.name['en'] || "Unknown";

            return (
                <div 
                    key={idx} 
                    className={`p-0.5 ${idx === 0 ? 'bg-amber-500 shadow-[0_0_30px_rgba(245,158,11,0.2)]' : 'bg-slate-800'} relative`}
                >
                    <div className="bg-black p-8 h-full relative overflow-hidden">
                        {idx === 0 && (
                        <div className="absolute top-0 right-0 bg-amber-500 text-black text-[10px] font-black uppercase px-4 py-1.5 tracking-widest flex items-center gap-2">
                            <Star size={10} fill="black" /> {t.primaryMatch}
                        </div>
                        )}
                        
                        <div className="flex items-start gap-6 mb-6">
                            <div className={`p-4 ${idx === 0 ? 'bg-amber-500' : 'bg-slate-900 border border-slate-800'}`}>
                                {idx === 0 ? getIcon(enName) : <div className="w-6 h-6 text-slate-600"></div>}
                            </div>
                            <div>
                                <h3 className={`text-2xl font-black uppercase tracking-tight ${idx === 0 ? 'text-white' : 'text-slate-400'}`}>
                                    {name}
                                </h3>
                                <div className="h-1 w-12 bg-slate-800 mt-4"></div>
                            </div>
                        </div>
                        
                        <p className={`leading-relaxed font-medium text-sm border-t border-slate-900 pt-6 mb-6 ${idx === 0 ? 'text-slate-300' : 'text-slate-600'}`}>
                            {description}
                        </p>
                        
                        <div className="flex gap-3 flex-wrap">
                        {arch.attributes.slice(0,3).map((attr, i) => (
                            <span key={i} className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest border ${
                                idx === 0 
                                ? 'border-amber-500/30 text-amber-500 bg-amber-500/5' 
                                : 'border-slate-800 text-slate-600 bg-slate-900'
                            }`}>
                            {ATTRIBUTE_LABELS[attr]?.[language] || attr.replace('_', ' ')}
                            </span>
                        ))}
                        </div>
                    </div>
                </div>
            );
        })}
      </div>

      <div className="mt-4 pt-6 border-t border-slate-900">
        <div className="flex items-center gap-4 bg-slate-900 border-l-2 border-amber-500 p-4 mb-6">
          <div className="w-2 h-2 bg-amber-500 animate-pulse rounded-full"></div>
          <p className="text-white text-xs font-bold uppercase tracking-widest">
            {t.nextMission}
          </p>
        </div>
        <button
          onClick={onContinue}
          className="w-full py-6 bg-white hover:bg-slate-200 text-black font-black uppercase tracking-[0.2em] text-sm transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] flex items-center justify-center gap-2 group"
        >
          {t.enterSim} <div className="w-2 h-2 bg-black group-hover:translate-x-2 transition-transform"></div>
        </button>
      </div>
    </div>
  );
};