
import React, { useState, useRef } from 'react';
import { UserProfile } from '../types';
import { User, Camera, ArrowRight, Shield, Check, Palette, Rocket, Briefcase, Video, Target, Layout, TrendingUp, Loader2 } from 'lucide-react';
import { completeProfileSetup, uploadAvatar } from '../services/supabaseClient';

interface Props {
  onComplete: () => void;
}

export const ProfileSetup: React.FC<Props> = ({ onComplete }) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [loading, setLoading] = useState(false);
  
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<UserProfile['role'] | null>(null);
  const [goal, setGoal] = useState<UserProfile['goal'] | null>(null);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [borderColor, setBorderColor] = useState('#f59e0b');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) {
          alert("Image too large. Please choose an image under 2MB.");
          return;
      }
      setLoading(true);
      try {
        const url = await uploadAvatar(file);
        if (url) setAvatarUrl(url);
      } catch (error) {
        console.error('Upload failed', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      await completeProfileSetup({
        username,
        displayName,
        role: role || 'FOUNDER',
        goal: goal || 'SCALE',
        avatarUrl,
        borderColor,
        language: 'pt'
      });
      // Ensure a small delay for persistence before notifying app
      setTimeout(() => {
          onComplete();
      }, 500);
    } catch (error) {
      console.error("Setup failed", error);
      setLoading(false);
    }
  };

  const colors = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#ffffff', '#64748b'];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black z-0"></div>
      
      <div className="relative z-10 w-full max-w-lg bg-black border-2 border-slate-800 shadow-[0_0_50px_rgba(245,158,11,0.15)] rounded-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="bg-slate-900/50 border-b border-slate-800 p-6 flex justify-between items-center">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-amber-500 rounded flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.5)]">
                    <Shield size={16} className="text-black" />
                </div>
                <div>
                    <h2 className="font-black text-white text-sm uppercase tracking-widest">IDENTITY PROTOCOL</h2>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">INITIALIZATION: {step}/04</p>
                </div>
            </div>
        </div>

        {/* Steps */}
        <div className="p-8 min-h-[400px] flex flex-col">
            {step === 1 && (
                <div className="animate-in slide-in-from-right-8 fade-in">
                    <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-2">DESIGNATION</h3>
                    <p className="text-slate-500 text-xs uppercase tracking-widest mb-8">Set your operational callsign.</p>
                    <div className="space-y-6">
                        <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">Codename (@)</label>
                            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full bg-slate-900 border border-slate-800 text-white p-4 rounded focus:border-amber-500 outline-none font-mono" placeholder="CODENAME" />
                        </div>
                        <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">Display Name</label>
                            <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full bg-slate-900 border border-slate-800 text-white p-4 rounded focus:border-amber-500 outline-none font-bold uppercase" placeholder="FULL NAME" />
                        </div>
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="animate-in slide-in-from-right-8 fade-in">
                    <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-2">ROLE & OBJECTIVE</h3>
                    <p className="text-slate-500 text-xs uppercase tracking-widest mb-8">Define parameters.</p>
                    <div className="space-y-3 mb-6">
                        {[{id:'FOUNDER',icon:<Rocket size={16}/>,label:'FOUNDER'},{id:'MARKETER',icon:<Briefcase size={16}/>,label:'MARKETER'},{id:'CREATOR',icon:<Video size={16}/>,label:'CREATOR'}].map(r => (
                            <button key={r.id} onClick={() => setRole(r.id as any)} className={`w-full p-3 border text-left flex items-center gap-3 transition-all ${role === r.id ? 'bg-amber-500 border-amber-500 text-black' : 'bg-black border-slate-800 text-slate-400'}`}>
                                {r.icon} <span className="font-black uppercase text-xs tracking-widest">{r.label}</span>
                            </button>
                        ))}
                    </div>
                    <div className="space-y-3">
                        {[{id:'SELL',icon:<Target size={16}/>,label:'SELL'},{id:'ORGANIZE',icon:<Layout size={16}/>,label:'ORGANIZE'},{id:'SCALE',icon:<TrendingUp size={16}/>,label:'SCALE'}].map(g => (
                            <button key={g.id} onClick={() => setGoal(g.id as any)} className={`w-full p-3 border text-left flex items-center gap-3 transition-all ${goal === g.id ? 'bg-white border-white text-black' : 'bg-black border-slate-800 text-slate-400'}`}>
                                {g.icon} <span className="font-black uppercase text-xs tracking-widest">{g.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="animate-in slide-in-from-right-8 fade-in text-center">
                    <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-2">VISUAL ID</h3>
                    <p className="text-slate-500 text-xs uppercase tracking-widest mb-8">Avatar & Signal Color.</p>
                    <div className="relative mb-8 inline-block group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <div className="w-32 h-32 rounded-full bg-black p-1 shadow-2xl" style={{ border: `4px solid ${borderColor}` }}>
                            {avatarUrl ? <img src={avatarUrl} className="w-full h-full rounded-full object-cover" /> : <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center"><User size={32} className="text-slate-600"/></div>}
                        </div>
                        <div className="absolute bottom-0 right-0 bg-amber-500 text-black p-2 rounded-full"><Camera size={16} /></div>
                        <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" />
                    </div>
                    <div className="flex justify-center gap-2 flex-wrap">
                        {colors.map(c => (
                            <button key={c} onClick={() => setBorderColor(c)} className={`w-8 h-8 rounded-full border-2 ${borderColor === c ? 'border-white scale-110' : 'border-transparent opacity-50'}`} style={{ backgroundColor: c }} />
                        ))}
                    </div>
                </div>
            )}

            {step === 4 && (
                <div className="animate-in slide-in-from-right-8 fade-in text-center">
                    <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-2">CONFIRM IDENTITY</h3>
                    <p className="text-slate-500 text-xs uppercase tracking-widest mb-8">Review before initialization.</p>
                    <div className="bg-gradient-to-b from-slate-900 to-black border border-slate-800 rounded-xl p-6 relative shadow-xl">
                        <div className="absolute top-3 left-3 px-2 py-1 bg-amber-500/10 border border-amber-500/20 rounded text-[8px] font-black text-amber-500 uppercase">VERIFIED</div>
                        <div className="w-20 h-20 rounded-full bg-black p-1 mx-auto mb-4" style={{ border: `2px solid ${borderColor}` }}>
                             {avatarUrl ? <img src={avatarUrl} className="w-full h-full rounded-full object-cover" /> : <div className="w-full h-full rounded-full bg-slate-800 flex items-center justify-center"><User/></div>}
                        </div>
                        <h2 className="text-xl font-black text-white uppercase">{displayName || 'UNKNOWN'}</h2>
                        <p className="text-amber-500 font-mono text-xs mb-4">@{username}</p>
                        <div className="flex justify-center gap-2">
                            <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-300 font-bold">{role}</span>
                            <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-300 font-bold">{goal}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-800 bg-black flex justify-between items-center">
            {step > 1 ? <button onClick={() => setStep(prev => (prev - 1) as any)} className="text-slate-500 hover:text-white text-xs font-bold uppercase">BACK</button> : <div></div>}
            {step < 4 ? (
                <button onClick={() => setStep(prev => (prev + 1) as any)} disabled={(step===1 && !username) || (step===2 && !role)} className="bg-white hover:bg-slate-200 text-black px-6 py-3 font-black uppercase text-xs rounded flex items-center gap-2 disabled:opacity-50">NEXT <ArrowRight size={14}/></button>
            ) : (
                <button onClick={handleFinish} disabled={loading} className="bg-amber-500 hover:bg-amber-400 text-black px-6 py-3 font-black uppercase text-xs rounded flex items-center gap-2 disabled:opacity-50">
                    {loading ? <Loader2 className="animate-spin" size={14}/> : <Check size={14}/>} INITIALIZE
                </button>
            )}
        </div>
      </div>
    </div>
  );
};
