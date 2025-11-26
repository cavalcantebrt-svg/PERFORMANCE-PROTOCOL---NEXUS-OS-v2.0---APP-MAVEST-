import React, { useEffect, useState } from 'react';
import { IdentityReport, Language, PostTemplate, ContentBlock, ViralAnalysis } from '../types';
import { UI_TEXT, STUDIO_TEMPLATES } from '../constants';
import { assembleContent, analyzeViralScore } from '../services/geminiService';
import { Clapperboard, Database, ArrowLeft, Flame, Plus, Sparkles, BarChart2, Edit3, Copy, Shield, Target } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  identityReport: IdentityReport | null;
  language: Language;
  onBack: () => void;
}

type ViewState = 'LOADING' | 'DASHBOARD' | 'TEMPLATE_SELECT' | 'EDITOR';

export const StudioFlow: React.FC<Props> = ({ identityReport, language, onBack }) => {
  const [view, setView] = useState<ViewState>('LOADING');
  const [streak, setStreak] = useState(0); // Mocked streak
  const [selectedTemplate, setSelectedTemplate] = useState<PostTemplate | null>(null);
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [generatedContent, setGeneratedContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [analysis, setAnalysis] = useState<ViralAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const t = UI_TEXT[language];

  useEffect(() => {
    // Simulate loading data
    const timer = setTimeout(() => {
      setView('DASHBOARD');
      setStreak(3); // Example: User has a 3-day streak
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // --- Handlers ---

  const handleSelectTemplate = (template: PostTemplate) => {
    setSelectedTemplate(template);
    setBlocks(JSON.parse(JSON.stringify(template.blocks))); // Deep copy
    setView('EDITOR');
    setGeneratedContent('');
    setAnalysis(null);
  };

  const updateBlock = (id: string, value: string) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, userInput: value } : b));
  };

  const handleAssemble = async () => {
    if (!identityReport) return;
    setIsGenerating(true);
    try {
      const result = await assembleContent(blocks, identityReport, language);
      setGeneratedContent(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnalyze = async () => {
    if (!identityReport || !generatedContent) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeViralScore(generatedContent, identityReport, language);
      setAnalysis(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // --- Renderers ---

  if (!identityReport) return null; // Should ideally show error state

  if (view === 'LOADING') {
    return (
      <div className="flex flex-col h-full bg-slate-950 p-6 items-center justify-center space-y-8">
         <div className="relative">
             <Database size={64} className="text-amber-500 animate-pulse" strokeWidth={1} />
             <div className="absolute -inset-8 border border-amber-500/20 rounded-full animate-ping"></div>
          </div>
          <h2 className="text-2xl font-black uppercase tracking-[0.2em] text-white">{t.studioImporting}</h2>
          <div className="w-64 h-0.5 bg-slate-800 overflow-hidden">
             <div className="h-full bg-amber-500 animate-[loading_2s_ease-in-out_infinite]" style={{ width: '50%' }}></div>
          </div>
      </div>
    );
  }

  if (view === 'DASHBOARD') {
    return (
      <div className="flex flex-col h-full bg-slate-950 p-8 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-12 pb-6 border-b border-slate-900">
            <div className="flex items-center gap-6">
                <div className="p-3 border border-amber-500 bg-amber-500/10">
                    <Clapperboard className="text-amber-500" size={28} strokeWidth={1.5} />
                </div>
                <div>
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">PHASE 1</div>
                    <h1 className="text-3xl font-black text-white tracking-wide uppercase">STUDIO FLOW</h1>
                </div>
            </div>
            <button onClick={onBack} className="p-3 hover:bg-slate-900 border border-transparent hover:border-slate-800 rounded-none text-slate-500 hover:text-white transition-colors">
                <ArrowLeft size={24} />
            </button>
        </div>

        {/* Identity Summary Card / Prime Directive */}
        <div className="bg-black border-2 border-slate-800 hover:border-amber-500/50 transition-colors p-8 mb-12 flex justify-between items-center relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
            <div className="absolute -right-10 -bottom-10 opacity-10">
                <Target size={150} className="text-amber-500" />
            </div>
            <div className="relative z-10">
                <div className="text-[10px] text-amber-500 font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                    <Target size={12} className="animate-pulse" /> PRIME DIRECTIVE
                </div>
                <div className="text-white font-black text-2xl uppercase tracking-tight mb-2">{identityReport.niche}</div>
                <div className="text-slate-400 text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                    <Shield size={12} /> {identityReport.avatarProfile}
                </div>
            </div>
            <div className="hidden md:block text-right relative z-10">
                 <div className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mb-2">Voice Tone</div>
                 <div className="text-white font-bold text-lg uppercase bg-slate-900 px-3 py-1 border border-slate-800">{identityReport.voiceTone}</div>
            </div>
        </div>

        {/* Streak & Actions */}
        <div className="grid grid-cols-2 gap-8 mb-12">
            <div className="bg-slate-900 border border-slate-800 p-8 flex flex-col items-center justify-center relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6 opacity-5">
                    <Flame size={120} className="text-amber-500" />
                </div>
                <div className="text-6xl font-black text-white mb-4 flex items-center gap-4">
                    {streak} <Flame className="text-amber-500 fill-amber-500 animate-pulse w-10 h-10" />
                </div>
                <div className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">{t.streak}</div>
            </div>

            <button 
                onClick={() => setView('TEMPLATE_SELECT')}
                className="bg-amber-500 hover:bg-amber-400 transition-all p-8 flex flex-col items-center justify-center group shadow-[0_0_30px_rgba(245,158,11,0.2)]"
            >
                <div className="bg-black p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
                    <Plus size={32} className="text-amber-500" strokeWidth={3} />
                </div>
                <div className="text-black font-black uppercase tracking-[0.2em] text-sm">{t.createBtn}</div>
            </button>
        </div>

        {/* Recent Creations Mock */}
        <div className="mt-8">
            <h3 className="text-slate-500 text-xs font-black uppercase tracking-[0.2em] mb-6 border-b border-slate-900 pb-2">Asset Library</h3>
            <div className="space-y-4">
                <div className="p-8 bg-black border border-slate-900 border-dashed text-slate-700 text-center font-mono text-xs uppercase tracking-widest">
                    // DATABASE EMPTY // AWAITING INPUT
                </div>
            </div>
        </div>
      </div>
    );
  }

  if (view === 'TEMPLATE_SELECT') {
    return (
        <div className="flex flex-col h-full bg-slate-950 p-8 overflow-y-auto">
            <div className="flex items-center gap-6 mb-12 border-b border-slate-900 pb-6">
                <button onClick={() => setView('DASHBOARD')} className="p-2 hover:bg-slate-900 text-slate-500 hover:text-white transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-3xl font-black text-white uppercase tracking-wide">{t.chooseTemplate}</h1>
            </div>
            
            <p className="text-amber-500 mb-8 font-mono text-xs uppercase tracking-widest border border-amber-500/20 bg-amber-500/5 px-4 py-2 inline-block self-start">
                {t.templateDesc}
            </p>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {STUDIO_TEMPLATES.map(template => (
                    <button
                        key={template.id}
                        onClick={() => handleSelectTemplate(template)}
                        className="bg-black hover:bg-slate-900 border border-slate-800 hover:border-amber-500 transition-all p-8 text-left group min-h-[250px] flex flex-col"
                    >
                        <div className="mb-auto p-0 text-slate-700 group-hover:text-amber-500 transition-colors">
                            <Database size={32} strokeWidth={1} />
                        </div>
                        <h3 className="text-xl font-black text-white mb-3 uppercase tracking-tight">
                            {template.name[language] || template.name['en']}
                        </h3>
                        <div className="h-0.5 w-8 bg-slate-800 group-hover:bg-amber-500 transition-colors mb-4"></div>
                        <p className="text-slate-500 text-xs leading-relaxed font-bold uppercase tracking-wide">
                            {template.description[language] || template.description['en']}
                        </p>
                    </button>
                ))}
            </div>
        </div>
    );
  }

  // EDITOR VIEW
  return (
    <div className="flex flex-col h-full bg-slate-950 md:flex-row overflow-hidden">
        {/* Left Panel: LEGO Builder */}
        <div className="flex-1 p-8 overflow-y-auto border-r border-slate-900 bg-black">
            <div className="flex items-center gap-4 mb-10 border-b border-slate-900 pb-6">
                <button onClick={() => setView('TEMPLATE_SELECT')} className="text-slate-600 hover:text-white transition-colors">
                    <ArrowLeft size={20} />
                </button>
                <h2 className="text-sm font-black text-white flex items-center gap-3 uppercase tracking-[0.2em]">
                    <Database size={16} className="text-amber-500" />
                    {t.legoBuilder}
                </h2>
            </div>

            <div className="space-y-10">
                {blocks.map((block) => (
                    <div key={block.id} className="relative pl-6 border-l-2 border-slate-800 focus-within:border-amber-500 transition-colors">
                        <div className="absolute -left-[5px] top-0 w-2 h-2 bg-slate-800 rounded-full group-focus-within:bg-amber-500"></div>
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-[10px] font-black text-black uppercase tracking-widest bg-amber-500 px-2 py-0.5">
                                {block.type}
                            </span>
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                {block.label[language] || block.label['en']}
                            </span>
                        </div>
                        <textarea
                            value={block.userInput}
                            onChange={(e) => updateBlock(block.id, e.target.value)}
                            placeholder={block.placeholder[language] || block.placeholder['en']}
                            className="w-full bg-slate-900/50 border border-slate-800 p-6 text-white placeholder-slate-700 focus:outline-none focus:border-amber-500 focus:bg-slate-900 transition-all h-32 resize-none font-mono text-sm"
                        />
                    </div>
                ))}
            </div>

            <button
                onClick={handleAssemble}
                disabled={isGenerating || blocks.some(b => !b.userInput.trim())}
                className="w-full mt-12 py-6 bg-white hover:bg-slate-200 text-black font-black uppercase tracking-[0.2em] text-sm transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_30px_rgba(255,255,255,0.05)] group"
            >
                {isGenerating ? (
                    <>
                        <Sparkles className="animate-spin w-4 h-4" /> {t.magicAssemble}...
                    </>
                ) : (
                    <>
                        <Sparkles className="w-4 h-4 text-amber-600 group-hover:rotate-12 transition-transform" /> {t.assembleAI}
                    </>
                )}
            </button>
        </div>

        {/* Right Panel: Result & Thermometer */}
        <div className="flex-1 p-8 bg-slate-950 overflow-y-auto flex flex-col">
            <div className="mb-6 flex justify-between items-center border-b border-slate-900 pb-4">
                 <h2 className="text-amber-500 font-mono font-bold uppercase tracking-[0.2em] text-[10px] flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-amber-500 animate-pulse rounded-full"></span>
                    OUTPUT PREVIEW
                 </h2>
                 {generatedContent && (
                     <div className="flex gap-2">
                        <button className="p-2 text-slate-500 hover:text-white bg-slate-900 border border-slate-800 hover:border-amber-500" title={t.editBlocks} onClick={() => {}}>
                             <Edit3 size={14} />
                        </button>
                        <button className="p-2 text-slate-500 hover:text-white bg-slate-900 border border-slate-800 hover:border-amber-500" title={t.copyText} onClick={() => navigator.clipboard.writeText(generatedContent)}>
                             <Copy size={14} />
                        </button>
                     </div>
                 )}
            </div>

            <div className="flex-1 bg-black border border-slate-900 text-slate-300 p-8 shadow-2xl mb-8 font-medium text-lg leading-relaxed whitespace-pre-line overflow-y-auto min-h-[400px]">
                {generatedContent || (
                    <span className="text-slate-800 font-mono text-xs uppercase tracking-widest flex items-center justify-center h-full">
                        {language === 'pt' 
                         ? "// AGUARDANDO MONTAGEM..." 
                         : "// AWAITING ASSEMBLY..."}
                    </span>
                )}
            </div>

            {generatedContent && (
                <div className="bg-slate-900 border border-amber-500/20 p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 blur-3xl rounded-full"></div>
                    
                    {!analysis ? (
                        <button
                            onClick={handleAnalyze}
                            disabled={isAnalyzing}
                            className="w-full py-5 bg-transparent border border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-black font-black uppercase tracking-[0.2em] text-sm transition-colors flex items-center justify-center gap-3"
                        >
                            {isAnalyzing ? (
                                <>
                                    <BarChart2 className="animate-pulse" /> {t.analyzing}
                                </>
                            ) : (
                                <>
                                    <BarChart2 /> {t.analyzing.replace('...', '')}
                                </>
                            )}
                        </button>
                    ) : (
                        <div className="animate-in slide-in-from-bottom-5 fade-in">
                            <div className="flex items-end justify-between mb-6">
                                <div className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">{t.viralScore}</div>
                                <div className={`text-5xl font-black ${
                                    analysis.score >= 80 ? 'text-green-500' : 
                                    analysis.score >= 50 ? 'text-amber-500' : 'text-red-500'
                                }`}>
                                    {analysis.score}<span className="text-lg text-slate-700 font-bold">/100</span>
                                </div>
                            </div>
                            
                            {/* Visual Bar */}
                            <div className="w-full h-2 bg-slate-800 mb-8 overflow-hidden">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${analysis.score}%` }}
                                    className={`h-full ${
                                        analysis.score >= 80 ? 'bg-green-500' : 
                                        analysis.score >= 50 ? 'bg-amber-500' : 'bg-red-500'
                                    }`}
                                />
                            </div>

                            <div className="space-y-4">
                                <div className="text-white text-[10px] font-black uppercase tracking-[0.2em] border-b border-slate-800 pb-2 flex items-center gap-2">
                                    <Shield size={10} className="text-amber-500" />
                                    {t.improvements}
                                </div>
                                {analysis.feedback.map((tip, idx) => (
                                    <div key={idx} className="flex items-start gap-3 text-xs text-slate-400 font-mono border border-slate-800 p-3 bg-black">
                                        <div className="mt-1 w-1.5 h-1.5 bg-amber-500 shrink-0" />
                                        {tip}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    </div>
  );
};