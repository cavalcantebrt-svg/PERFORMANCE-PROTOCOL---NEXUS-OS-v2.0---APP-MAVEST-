import React, { useState } from 'react';
import { Compass, ArrowRight, ShieldCheck, Globe, Rocket, Briefcase, Video, Target, Layout, TrendingUp } from 'lucide-react';
import { Language, UserProfile } from '../types';
import { UI_TEXT } from '../constants';

interface Props {
  onStart: (profile: UserProfile) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const Onboarding: React.FC<Props> = ({ onStart, language, setLanguage }) => {
  const [step, setStep] = useState<'LANG' | 'ROLE' | 'GOAL'>('LANG');
  const [selectedRole, setSelectedRole] = useState<'FOUNDER' | 'MARKETER' | 'CREATOR' | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<'SELL' | 'ORGANIZE' | 'SCALE' | null>(null);
  
  const t = UI_TEXT[language];

  const languages: { code: Language; flag: string; label: string; currency: string }[] = [
    { code: 'en', flag: '🇺🇸', label: 'ENGLISH', currency: '$' },
    { code: 'zh', flag: '🇨🇳', label: 'CHINESE', currency: '¥' },
    { code: 'es', flag: '🇪🇸', label: 'SPANISH', currency: '€' },
    { code: 'de', flag: '🇩🇪', label: 'GERMAN', currency: '€' },
    { code: 'fr', flag: '🇫🇷', label: 'FRENCH', currency: '€' },
    { code: 'pt', flag: '🇧🇷', label: 'PORTUGUÊS', currency: 'R$' },
  ];

  const handleStart = () => {
    if (selectedRole && selectedGoal) {
        onStart({ 
            role: selectedRole, 
            goal: selectedGoal, 
            focus: '', 
            proficiencyLevel: 'NOVICE',
            isProfileSetup: true 
        });
    }
  };

  // Step 1: Language
  if (step === 'LANG') {
    return (
        <div className="flex flex-col items-center justify-center min-h-full text-center p-6 space-y-10 bg-slate-950 overflow-y-auto">
        <div className="relative mt-8">
            <div className="absolute -inset-4 bg-amber-500/10 rounded-full blur-2xl opacity-50 animate-pulse"></div>
            <div className="relative bg-black rounded-full p-10 border border-amber-500 shadow-[0_0_50px_rgba(245,158,11,0.2)]">
            <Compass size={80} className="text-amber-500" strokeWidth={1} />
            </div>
            <div className="absolute top-0 right-0">
                <ShieldCheck className="text-white fill-slate-950 w-8 h-8" />
            </div>
        </div>
        
        <div className="space-y-4">
            <div className="text-amber-500 font-mono text-[10px] tracking-[0.4em] font-bold uppercase border border-amber-500/20 px-4 py-1 inline-block bg-amber-500/5">MAVE PROTOCOL</div>
            <h1 className="text-6xl font-black tracking-tighter text-white">
            PHASE 0
            </h1>
            <p className="text-slate-400 max-w-lg text-sm font-bold tracking-widest uppercase leading-relaxed mx-auto">
            {language === 'en' 
                ? "Strategy & Identity. Stop guessing. Define your Performance Archetype before executing."
                : t.launcherSubtitle}
            </p>
        </div>

        <div className="w-full max-w-lg">
            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-4 flex items-center justify-center gap-2">
                <Globe size={12} />
                {t.selectLang}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {languages.map((lang) => (
                    <button
                        key={lang.code}
                        onClick={() => setLanguage(lang.code)}
                        className={`p-4 border transition-all flex flex-col items-center gap-2 relative overflow-hidden group ${
                            language === lang.code
                            ? 'border-amber-500 bg-amber-500 text-black font-bold shadow-[0_0_20px_rgba(245,158,11,0.3)]' 
                            : 'border-slate-800 bg-black text-slate-500 hover:border-slate-600 hover:text-slate-300'
                        }`}
                    >
                        <div className="flex justify-between w-full opacity-50">
                            <span className="text-[10px] font-mono">{lang.code.toUpperCase()}</span>
                            <span className="text-[10px] font-mono">{lang.currency}</span>
                        </div>
                        <span className="text-3xl grayscale group-hover:grayscale-0 transition-all">{lang.flag}</span>
                        <span className="text-[10px] font-black tracking-widest uppercase">{lang.label}</span>
                    </button>
                ))}
            </div>
        </div>

        <button
            onClick={() => setStep('ROLE')}
            className="group relative inline-flex items-center gap-4 px-12 py-6 bg-white hover:bg-slate-200 text-black rounded-none transform transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] font-black tracking-[0.2em] uppercase text-xs mb-8"
        >
            CONTINUE
            <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
        </button>
        </div>
    );
  }

  // Step 2: Role Selection
  if (step === 'ROLE') {
    return (
        <div className="flex flex-col items-center justify-center min-h-full text-center p-6 space-y-10 bg-slate-950 overflow-y-auto animate-in slide-in-from-right-8 fade-in duration-500">
            <div className="space-y-4">
                <div className="text-amber-500 font-mono text-[10px] tracking-[0.4em] font-bold uppercase border border-amber-500/20 px-4 py-1 inline-block bg-amber-500/5">IDENTITY MATRIX</div>
                <h2 className="text-4xl font-black text-white uppercase tracking-tighter">{t.selectRole}</h2>
            </div>

            <div className="grid gap-4 w-full max-w-md">
                {[
                    { id: 'FOUNDER', icon: <Rocket size={24} />, label: t.roleFounder, desc: t.roleFounderDesc },
                    { id: 'MARKETER', icon: <Briefcase size={24} />, label: t.roleMarketer, desc: t.roleMarketerDesc },
                    { id: 'CREATOR', icon: <Video size={24} />, label: t.roleCreator, desc: t.roleCreatorDesc }
                ].map((role) => (
                    <button
                        key={role.id}
                        onClick={() => setSelectedRole(role.id as any)}
                        className={`p-6 border text-left flex items-center gap-4 transition-all group ${
                            selectedRole === role.id 
                            ? 'bg-amber-500 border-amber-500 shadow-[0_0_30px_rgba(245,158,11,0.2)]' 
                            : 'bg-black border-slate-800 hover:border-slate-500'
                        }`}
                    >
                        <div className={`p-3 rounded-full ${selectedRole === role.id ? 'bg-black text-amber-500' : 'bg-slate-900 text-slate-400'}`}>
                            {role.icon}
                        </div>
                        <div>
                            <h3 className={`text-sm font-black uppercase tracking-widest ${selectedRole === role.id ? 'text-black' : 'text-white'}`}>{role.label}</h3>
                            <p className={`text-xs mt-1 ${selectedRole === role.id ? 'text-slate-900 font-bold' : 'text-slate-500'}`}>{role.desc}</p>
                        </div>
                    </button>
                ))}
            </div>

            <button
                onClick={() => setStep('GOAL')}
                disabled={!selectedRole}
                className="group relative inline-flex items-center gap-4 px-12 py-6 bg-white hover:bg-slate-200 text-black rounded-none transform transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] font-black tracking-[0.2em] uppercase text-xs mb-8 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                NEXT STEP
                <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
            </button>
        </div>
    );
  }

  // Step 3: Goal Selection
  return (
    <div className="flex flex-col items-center justify-center min-h-full text-center p-6 space-y-10 bg-slate-950 overflow-y-auto animate-in slide-in-from-right-8 fade-in duration-500">
        <div className="space-y-4">
             <div className="text-amber-500 font-mono text-[10px] tracking-[0.4em] font-bold uppercase border border-amber-500/20 px-4 py-1 inline-block bg-amber-500/5">OBJECTIVE VECTOR</div>
             <h2 className="text-4xl font-black text-white uppercase tracking-tighter">{t.selectGoal}</h2>
        </div>

        <div className="grid gap-4 w-full max-w-md">
            {[
                { id: 'SELL', icon: <Target size={24} />, label: t.goalSell },
                { id: 'ORGANIZE', icon: <Layout size={24} />, label: t.goalOrganize },
                { id: 'SCALE', icon: <TrendingUp size={24} />, label: t.goalScale }
            ].map((goal) => (
                <button
                    key={goal.id}
                    onClick={() => setSelectedGoal(goal.id as any)}
                    className={`p-6 border text-left flex items-center gap-4 transition-all group ${
                        selectedGoal === goal.id 
                        ? 'bg-white border-white shadow-[0_0_30px_rgba(255,255,255,0.2)]' 
                        : 'bg-black border-slate-800 hover:border-slate-500'
                    }`}
                >
                    <div className={`p-3 rounded-full ${selectedGoal === goal.id ? 'bg-black text-white' : 'bg-slate-900 text-slate-400'}`}>
                        {goal.icon}
                    </div>
                    <div>
                        <h3 className={`text-sm font-black uppercase tracking-widest ${selectedGoal === goal.id ? 'text-black' : 'text-white'}`}>{goal.label}</h3>
                    </div>
                </button>
            ))}
        </div>

        <button
            onClick={handleStart}
            disabled={!selectedGoal}
            className="group relative inline-flex items-center gap-4 px-12 py-6 bg-amber-500 hover:bg-amber-400 text-black rounded-none transform transition-all shadow-[0_0_30px_rgba(245,158,11,0.3)] font-black tracking-[0.2em] uppercase text-xs mb-8 disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {t.startBtn}
            <Rocket className="w-5 h-5 group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" />
        </button>
    </div>
  );
};