import React, { useEffect, useState } from 'react';
import { AppState, IdentityReport } from '../types';
import { generateIdentityReport } from '../services/geminiService';
import { BrainCircuit, Fingerprint, ArrowRight, ShieldCheck, FileText, Lock } from 'lucide-react';
import { UI_TEXT } from '../constants';

interface Props {
  state: AppState;
  onTransmit: (report: IdentityReport) => void;
}

export const FinalReport: React.FC<Props> = ({ state, onTransmit }) => {
  const [report, setReport] = useState<IdentityReport | null>(state.finalReport);
  const [loading, setLoading] = useState(!state.finalReport);
  const [error, setError] = useState<string | null>(null);
  const t = UI_TEXT[state.language];

  useEffect(() => {
    if (state.finalReport) {
        setReport(state.finalReport);
        setLoading(false);
        return;
    }

    const generate = async () => {
      setLoading(true);
      try {
        const result = await generateIdentityReport(
          state.swipes,
          state.chatHistory,
          state.topArchetypes,
          state.refinedNiche, // Pass the refined niche here
          state.language
        );
        setReport(result);
      } catch (e) {
        setError("Failed to generate report. Please try again.");
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    generate();
  }, [state.language]); 

  const handleTransmit = () => {
    if (report) {
        onTransmit(report); 
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center space-y-10 bg-slate-950">
        <div className="relative">
          <BrainCircuit size={100} className="text-amber-500 animate-pulse" strokeWidth={0.5} />
          <div className="absolute inset-0 border border-amber-500 rounded-full opacity-20 animate-ping"></div>
        </div>
        <div>
            <h2 className="text-3xl font-black text-white uppercase tracking-widest mb-3">{t.synthesizing}</h2>
            <p className="text-amber-500 font-mono text-xs max-w-md mx-auto animate-pulse tracking-widest">
            {t.synthesizingDesc}
            </p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-red-500">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 md:p-12 max-w-6xl mx-auto bg-slate-950">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 border-b-2 border-slate-900 pb-8 gap-6">
        <div>
            <div className="flex items-center gap-3 mb-4">
                <ShieldCheck className="text-amber-500 w-6 h-6" />
                <span className="text-amber-500 font-mono text-xs font-bold tracking-[0.2em] bg-amber-500/10 px-3 py-1">PHASE 0 COMPLETE</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-black text-white tracking-tighter uppercase leading-none">{t.reportTitle}</h1>
        </div>
        <div className="text-left md:text-right">
            <div className="text-slate-600 font-black text-[10px] tracking-widest uppercase mb-1">ENCRYPTION PROTOCOL</div>
            <div className="text-white font-mono text-sm border border-slate-800 px-4 py-2 inline-block">AES-256 // MAVE-NET</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-10 mb-16">
        {/* Primary Card */}
        <div className="bg-black border-2 border-amber-500 p-10 relative overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.1)]">
            <div className="absolute -right-10 -top-10 opacity-5">
                <Fingerprint size={300} className="text-amber-500" />
            </div>
            
            <div className="mb-10 relative z-10">
                <h3 className="text-amber-500 text-[10px] uppercase tracking-[0.4em] font-black mb-3 border-b border-amber-500/30 pb-3 inline-block">{t.primaryMatch}</h3>
                <div className="text-4xl md:text-5xl font-black text-white leading-tight uppercase mb-2">{report.niche}</div>
                <div className="text-2xl text-slate-400 font-light uppercase tracking-wide">{report.subNiche}</div>
            </div>
            
            <div className="space-y-6 pt-8 border-t border-slate-900 relative z-10">
                <div className="flex justify-between items-center text-sm group">
                    <span className="text-slate-600 font-bold uppercase text-[10px] tracking-widest group-hover:text-amber-500 transition-colors">COMMON ENEMY</span>
                    <span className="font-bold text-white uppercase tracking-wider">{report.commonEnemy}</span>
                </div>
                <div className="flex justify-between items-center text-sm group">
                    <span className="text-slate-600 font-bold uppercase text-[10px] tracking-widest group-hover:text-amber-500 transition-colors">VOICE TONE</span>
                    <span className="font-bold text-amber-500 uppercase tracking-wider">{report.voiceTone}</span>
                </div>
                <div className="flex justify-between items-center text-sm group">
                    <span className="text-slate-600 font-bold uppercase text-[10px] tracking-widest group-hover:text-amber-500 transition-colors">EXP LEVEL</span>
                    <span className="font-bold text-white uppercase tracking-wider">{report.experienceLevel}</span>
                </div>
            </div>
        </div>

        {/* Rationale Card */}
        <div className="bg-slate-900 p-10 flex flex-col border border-slate-800">
            <div className="flex items-center gap-3 mb-8">
                <FileText className="text-slate-500 w-5 h-5" />
                <h3 className="text-slate-500 text-[10px] uppercase tracking-[0.3em] font-bold">{t.whyPath}</h3>
            </div>
            <p className="text-slate-300 leading-relaxed font-medium text-lg flex-1 font-sans">
                {report.rationale}
            </p>
            <div className="mt-8 pt-6 border-t border-slate-800 flex justify-between items-center opacity-50">
                <span className="text-[10px] font-mono text-slate-600">AI GENERATED RATIONALE</span>
                <span className="text-[10px] font-mono text-slate-600">VERIFIED</span>
            </div>
        </div>
      </div>

      {/* Avatar Profile */}
      <div className="bg-slate-900 border-l-4 border-amber-500 p-10 mb-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5">
            <Lock size={100} className="text-white" />
        </div>
        <h3 className="text-amber-500 text-[10px] uppercase tracking-[0.4em] font-black mb-6">{t.avatarProfile}</h3>
        <p className="text-white text-2xl md:text-3xl font-bold leading-relaxed uppercase tracking-tight relative z-10">{report.avatarProfile}</p>
      </div>

      <div className="flex flex-col items-center max-w-lg mx-auto">
        <button 
            onClick={handleTransmit}
            className="group px-12 py-8 bg-white hover:bg-slate-200 text-black font-black text-xl uppercase tracking-[0.2em] shadow-[0_0_50px_rgba(255,255,255,0.1)] transition-all w-full flex items-center justify-center gap-6 hover:-translate-y-1"
        >
            {t.transmit}
            <ArrowRight className="group-hover:translate-x-2 transition-transform w-6 h-6" strokeWidth={3} />
        </button>
        <div className="flex items-center gap-3 mt-8 opacity-60">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
            <p className="text-slate-500 text-[10px] font-mono tracking-[0.2em] uppercase">
                {t.secureTransfer}
            </p>
        </div>
      </div>
    </div>
  );
};