
import React, { useState } from 'react';
import { Language } from '../types';
import { UI_TEXT, MOCK_AUDIT_LOGS } from '../constants';
import { X, ShieldCheck, Lock, Globe, Download, User, Activity } from 'lucide-react';

interface Props {
  language: Language;
  setLanguage: (lang: Language) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<Props> = ({ language, setLanguage, onClose }) => {
  const [activeTab, setActiveTab] = useState<'SECURITY' | 'ACCOUNT'>('ACCOUNT');
  const t = UI_TEXT[language];

  const languages: { code: Language; flag: string; label: string }[] = [
    { code: 'en', flag: '🇺🇸', label: 'ENGLISH' },
    { code: 'zh', flag: '🇨🇳', label: 'CHINESE' },
    { code: 'es', flag: '🇪🇸', label: 'SPANISH' },
    { code: 'de', flag: '🇩🇪', label: 'GERMAN' },
    { code: 'fr', flag: '🇫🇷', label: 'FRENCH' },
    { code: 'pt', flag: '🇧🇷', label: 'PORTUGUÊS' },
  ];

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200">
        <div className="bg-black border-2 border-slate-800 w-full max-w-2xl shadow-[0_0_50px_rgba(245,158,11,0.1)] rounded-xl overflow-hidden flex flex-col h-[80vh]">
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-slate-900 bg-slate-950">
                <h3 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
                    <User size={24} className="text-amber-500" />
                    {t.settings}
                </h3>
                <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                    <X size={24} />
                </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-900">
                <button onClick={() => setActiveTab('ACCOUNT')} className={`flex-1 py-4 text-xs font-black uppercase tracking-[0.2em] transition-colors ${activeTab === 'ACCOUNT' ? 'bg-slate-900 text-white border-b-2 border-amber-500' : 'text-slate-500 hover:text-slate-300'}`}>ACCOUNT</button>
                <button onClick={() => setActiveTab('SECURITY')} className={`flex-1 py-4 text-xs font-black uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 ${activeTab === 'SECURITY' ? 'bg-slate-900 text-amber-500 border-b-2 border-amber-500' : 'text-slate-500 hover:text-slate-300'}`}><ShieldCheck size={14} /> SECURITY</button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 bg-slate-950">
                {activeTab === 'ACCOUNT' && (
                    <div className="space-y-10">
                        <div>
                            <p className="text-amber-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-4 flex items-center gap-2"><Globe size={14} /> {t.selectLang}</p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {languages.map((lang) => (
                                    <button key={lang.code} onClick={() => setLanguage(lang.code)} className={`p-4 border flex flex-col items-center justify-center gap-2 transition-all group ${language === lang.code ? 'bg-amber-500 text-black border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.3)]' : 'bg-black border-slate-800 text-slate-500 hover:border-slate-600'}`}>
                                        <span className="text-2xl grayscale group-hover:grayscale-0">{lang.flag}</span>
                                        <span className="font-black tracking-widest text-[10px] uppercase">{lang.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-4">DATA MANAGEMENT</p>
                            <button className="w-full p-4 border border-slate-800 bg-black text-white hover:bg-slate-900 flex items-center justify-between group transition-colors">
                                <span className="font-bold text-xs uppercase tracking-wider">EXPORT ALL DATA (JSON)</span>
                                <Download size={16} className="text-slate-500 group-hover:text-white" />
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'SECURITY' && (
                    <div className="space-y-8">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-black border border-green-900 p-4 rounded-lg flex flex-col items-center text-center gap-2 relative overflow-hidden">
                                <div className="absolute inset-0 bg-green-500/5 animate-pulse"></div>
                                <ShieldCheck size={24} className="text-green-500" />
                                <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">{t.rlsActive}</span>
                            </div>
                            <div className="bg-black border border-slate-800 p-4 rounded-lg flex flex-col items-center text-center gap-2">
                                <Lock size={24} className="text-amber-500" />
                                <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">{t.encryptionActive}</span>
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center justify-between mb-4 border-b border-slate-900 pb-2">
                                <h4 className="text-white font-bold text-xs uppercase tracking-widest">{t.auditLog}</h4>
                                <span className="text-[10px] text-slate-500 font-mono"><Activity size={10} className="inline mr-1"/>LIVE</span>
                            </div>
                            <div className="space-y-2">
                                {MOCK_AUDIT_LOGS.map((log) => (
                                    <div key={log.id} className="flex items-center justify-between bg-black p-3 border border-slate-800 rounded text-xs">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-white uppercase">{log.action}</span>
                                            <span className="text-slate-500 font-mono text-[10px]">{log.timestamp}</span>
                                        </div>
                                        <div className="text-right flex flex-col items-end">
                                            <span className="text-slate-400 font-mono text-[10px] uppercase">{log.device}</span>
                                            <span className="text-green-500 font-black text-[10px] tracking-wider">{log.status}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded text-[10px] text-amber-500/80 font-mono leading-relaxed">
                            ENCRYPTION LAYER: ACTIVE. ALL TRANSACTIONS SECURED.
                        </div>
                    </div>
                )}
            </div>

            <div className="p-6 border-t border-slate-900 bg-black">
                <button onClick={onClose} className="w-full py-4 bg-white text-black font-black uppercase tracking-[0.2em] text-sm hover:bg-slate-200 transition-colors">{t.close}</button>
            </div>
        </div>
    </div>
  );
};
