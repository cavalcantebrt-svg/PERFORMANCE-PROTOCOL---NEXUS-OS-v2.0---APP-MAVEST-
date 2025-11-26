
import React, { useState } from 'react';
import { AuthView } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { ShieldCheck, Lock, Fingerprint, ArrowRight, Loader2, UserPlus, LogIn } from 'lucide-react';

interface Props {
  onAuthSuccess: () => void;
}

export const AuthScreen: React.FC<Props> = ({ onAuthSuccess }) => {
  const { login, register } = useAuth();
  const [view, setView] = useState<AuthView>('LOGIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState(''); // For Register
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (view === 'LOGIN') {
        await login(email, password);
      } else {
        if (!username) {
            setError("Username is required for protocol initiation.");
            setLoading(false);
            return;
        }
        await register(email, password, username);
      }
      
      // If successful, the Context updates session, App.tsx re-renders, and this screen unmounts.
      // We don't strictly need to call onAuthSuccess manually if App.tsx watches 'session', 
      // but we can keep it for any cleanup.
      onAuthSuccess();

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Authentication Protocol Failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background FX */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black z-0"></div>
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-50"></div>
      
      <div className="relative z-10 w-full max-w-md bg-black border border-slate-800 shadow-[0_0_100px_rgba(245,158,11,0.1)] p-8 md:p-12 backdrop-blur-xl">
        
        {/* Logo / Header */}
        <div className="text-center mb-10">
            <div className="mx-auto w-16 h-16 bg-slate-900 border border-amber-500 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(245,158,11,0.3)]">
                <Fingerprint size={32} className="text-amber-500" />
            </div>
            <h1 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">MAVE PROTOCOL</h1>
            <div className="flex items-center justify-center gap-2 text-[10px] font-mono text-amber-500 font-bold uppercase tracking-[0.3em]">
                <ShieldCheck size={12} /> Secure Access
            </div>
        </div>

        {/* Toggle */}
        <div className="flex border-b border-slate-800 mb-8">
            <button 
                onClick={() => { setView('LOGIN'); setError(null); }}
                className={`flex-1 py-3 text-xs font-black uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 ${view === 'LOGIN' ? 'text-white border-b-2 border-amber-500' : 'text-slate-600 hover:text-slate-400'}`}
            >
                <LogIn size={12} /> LOGIN
            </button>
            <button 
                onClick={() => { setView('REGISTER'); setError(null); }}
                className={`flex-1 py-3 text-xs font-black uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 ${view === 'REGISTER' ? 'text-white border-b-2 border-amber-500' : 'text-slate-600 hover:text-slate-400'}`}
            >
                <UserPlus size={12} /> REGISTER
            </button>
        </div>

        {/* Form */}
        <form onSubmit={handleAuth} className="space-y-6">
            {view === 'REGISTER' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-4">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Username</label>
                    <input 
                        type="text" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 text-white p-4 focus:outline-none focus:border-amber-500 transition-colors font-mono text-sm"
                        placeholder="CODENAME"
                        required
                    />
                </div>
            )}

            <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email Address</label>
                <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-white p-4 focus:outline-none focus:border-amber-500 transition-colors font-mono text-sm"
                    placeholder="USER@MAVE.NET"
                    required
                />
            </div>

            <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Password</label>
                <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-white p-4 focus:outline-none focus:border-amber-500 transition-colors font-mono text-sm"
                    placeholder="••••••••"
                    required
                />
            </div>

            {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/50 text-red-500 text-xs font-bold uppercase tracking-wide flex items-start gap-2">
                    <Lock size={14} className="mt-0.5 shrink-0" />
                    {error}
                </div>
            )}

            <button 
                type="submit"
                disabled={loading}
                className="w-full bg-white hover:bg-slate-200 text-black font-black uppercase tracking-[0.2em] py-5 mt-4 shadow-[0_0_30px_rgba(255,255,255,0.1)] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
                {loading ? <Loader2 className="animate-spin" /> : (
                    <>
                        {view === 'LOGIN' ? 'INITIATE SESSION' : 'CREATE IDENTITY'} <ArrowRight size={18} />
                    </>
                )}
            </button>
        </form>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-slate-900 text-center">
            <p className="text-[10px] text-slate-600 font-mono uppercase tracking-widest">
                SECURE SERVER // v2.4.0
            </p>
        </div>
      </div>
    </div>
  );
};
