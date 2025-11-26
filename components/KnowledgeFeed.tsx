
import React, { useEffect, useState } from 'react';
import { generateDailyInsights } from '../services/geminiService';
import { Language, Lesson } from '../types';
import { UI_TEXT, MOCK_LESSONS } from '../constants';
import { BookOpen, Zap, Clock, Star, PlayCircle, FileText } from 'lucide-react';

interface Props {
  niche: string | null;
  language: Language;
}

export const KnowledgeFeed: React.FC<Props> = ({ niche, language }) => {
  const [insights, setInsights] = useState<{title: string, content: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const t = UI_TEXT[language];

  useEffect(() => {
    const fetchInsights = async () => {
      setLoading(true);
      try {
        const data = await generateDailyInsights(niche, language);
        setInsights(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchInsights();
  }, [niche, language]);

  return (
    <div className="flex flex-col h-full bg-slate-950 overflow-y-auto pb-24">
      {/* Header */}
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
            <BookOpen className="text-amber-500" />
            <h2 className="text-xl font-black text-white uppercase tracking-widest">{t.knowledgeFeed}</h2>
        </div>

        {/* Daily Insights (Story Format) */}
        <div className="mb-10">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Zap size={14} className="text-amber-500" /> {t.dailyInsights}
            </h3>
            
            <div className="flex overflow-x-auto gap-4 pb-4 snap-x no-scrollbar">
                {loading ? (
                    [1,2,3].map(i => <div key={i} className="min-w-[280px] h-40 bg-slate-900 animate-pulse rounded-xl border border-slate-800"></div>)
                ) : (
                    insights.map((insight, idx) => (
                        <div 
                            key={idx} 
                            className="min-w-[280px] bg-gradient-to-br from-slate-900 to-black border border-slate-800 p-6 rounded-xl relative overflow-hidden group hover:border-amber-500/50 transition-colors snap-center shadow-lg"
                        >
                            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-colors"></div>
                            <div className="absolute top-4 right-4 text-slate-700 font-mono text-xs">#{idx + 1}</div>
                            
                            <h4 className="text-white font-bold mb-3 uppercase text-sm tracking-wide leading-tight relative z-10">{insight.title}</h4>
                            <p className="text-slate-400 text-xs leading-relaxed relative z-10 line-clamp-3">{insight.content}</p>
                            
                            <div className="mt-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-amber-500 opacity-60 group-hover:opacity-100 transition-opacity">
                                READ MORE <div className="w-10 h-0.5 bg-amber-500"></div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>

        {/* Micro-Learning Modules (Vertical List but Card Style) */}
        <div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Core Modules</h3>
            <div className="space-y-4">
                {MOCK_LESSONS.map((lesson) => (
                    <div key={lesson.id} className="bg-black border border-slate-800 rounded-xl overflow-hidden hover:border-amber-500 transition-all group shadow-md flex">
                        {/* Color Strip / Thumbnail Placeholder */}
                        <div className={`w-24 bg-slate-900 flex items-center justify-center relative`}>
                            <div className={`absolute inset-0 opacity-20 ${lesson.thumbnailColor}`}></div>
                            {lesson.type === 'VIDEO' ? <PlayCircle className="text-white opacity-50" /> : <FileText className="text-white opacity-50" />}
                        </div>
                        
                        <div className="flex-1 p-4 flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-[10px] bg-slate-900 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">{lesson.category}</span>
                                    <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1"><Clock size={10} /> {lesson.duration}</span>
                                </div>
                                <h4 className="text-white font-bold uppercase text-sm group-hover:text-amber-500 transition-colors">{lesson.title}</h4>
                            </div>
                            <div className="flex flex-col items-center gap-1">
                                <div className="bg-amber-500/10 border border-amber-500/30 rounded-full p-2">
                                    <Star size={16} className="text-amber-500 fill-amber-500" />
                                </div>
                                <span className="text-[10px] font-bold text-slate-400">+{lesson.xpReward}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};
