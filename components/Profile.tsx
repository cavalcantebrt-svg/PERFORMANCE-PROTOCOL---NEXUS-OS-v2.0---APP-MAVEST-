
import React, { useState, useRef } from 'react';
import { UserProfile } from '../types';
import { User, Edit2, Camera, X, Check, Shield, Loader2, Palette } from 'lucide-react';
import { updateUserProfile, uploadAvatar } from '../services/supabaseClient';

interface Props {
  profile: UserProfile;
  onClose: () => void;
  onUpdate: (profile: UserProfile) => void;
}

export const Profile: React.FC<Props> = ({ profile, onClose, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [displayName, setDisplayName] = useState(profile.displayName || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [borderColor, setBorderColor] = useState(profile.borderColor || '#f59e0b');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateUserProfile({
        displayName,
        bio,
        borderColor,
        avatarUrl
      });
      onUpdate({ ...profile, displayName, bio, borderColor, avatarUrl });
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update profile', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLoading(true);
      try {
        const url = await uploadAvatar(e.target.files[0]);
        if (url) setAvatarUrl(url);
      } catch (error) {
        console.error('Upload failed', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const colors = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#ffffff', '#64748b'];

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-6 animate-in zoom-in-95 duration-200">
      <div className="bg-slate-950 border-2 border-slate-800 w-full max-w-md shadow-[0_0_50px_rgba(245,158,11,0.15)] rounded-2xl overflow-hidden flex flex-col relative">
        
        {/* Close Button */}
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white z-10">
          <X size={24} />
        </button>

        {/* Header / Banner */}
        <div className="h-32 bg-gradient-to-b from-slate-900 to-slate-950 relative border-b border-slate-900">
           <div className="absolute top-4 left-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-amber-500 border border-amber-500/20 bg-amber-500/5 px-2 py-1 rounded">
              <Shield size={12} /> Identity Card
           </div>
        </div>

        {/* Profile Content */}
        <div className="px-8 pb-8 -mt-16 flex flex-col items-center text-center">
           {/* Avatar */}
           <div className="relative mb-4 group">
              <div 
                className="w-32 h-32 rounded-full bg-black p-1 shadow-2xl"
                style={{ border: `4px solid ${borderColor}`, boxShadow: `0 0 20px ${borderColor}40` }}
              >
                 {avatarUrl ? (
                    <img src={avatarUrl} alt="Profile" className="w-full h-full rounded-full object-cover" />
                 ) : (
                    <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center">
                        <User size={48} className="text-slate-700" />
                    </div>
                 )}
              </div>
              
              {isEditing && (
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 bg-amber-500 text-black p-2 rounded-full hover:scale-110 transition-transform shadow-lg"
                >
                    <Camera size={16} />
                </button>
              )}
              <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" />
           </div>

           {isEditing ? (
             <div className="w-full space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <div className="text-left">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">Display Name</label>
                    <input 
                        type="text" 
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full bg-black border border-slate-800 text-white p-3 rounded text-sm focus:border-amber-500 outline-none text-center font-bold"
                    />
                </div>
                
                <div className="text-left">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">Bio / Directive</label>
                    <textarea 
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        className="w-full bg-black border border-slate-800 text-white p-3 rounded text-xs focus:border-amber-500 outline-none text-center resize-none h-20 leading-relaxed"
                        placeholder="ENTER YOUR MISSION..."
                    />
                </div>

                <div className="text-left">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <Palette size={12} /> Border Signal
                    </label>
                    <div className="flex justify-center gap-2">
                        {colors.map(color => (
                            <button
                                key={color}
                                onClick={() => setBorderColor(color)}
                                className={`w-6 h-6 rounded-full border-2 transition-transform ${borderColor === color ? 'border-white scale-125' : 'border-transparent scale-100'}`}
                                style={{ backgroundColor: color }}
                            />
                        ))}
                    </div>
                </div>

                <button 
                    onClick={handleSave}
                    disabled={loading}
                    className="w-full py-3 bg-white hover:bg-slate-200 text-black font-black uppercase tracking-widest text-xs rounded mt-4 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" size={14} /> : <Check size={14} />}
                    SAVE CHANGES
                </button>
             </div>
           ) : (
             <div className="w-full animate-in fade-in slide-in-from-bottom-4">
                <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-1">
                    {displayName || profile.username}
                </h2>
                <div className="text-amber-500 font-mono text-xs uppercase tracking-widest mb-6 opacity-80">
                    @{profile.username} <span className="text-slate-600 mx-2">|</span> ID: {profile.accountId || '---'}
                </div>

                <div className="bg-slate-900/50 border border-slate-900 p-4 rounded-xl mb-6">
                    <p className="text-slate-400 text-sm leading-relaxed font-medium max-w-xs mx-auto">
                        {bio || "No bio established. User is operating in stealth mode."}
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8 w-full">
                    <div className="bg-black p-3 border border-slate-800 rounded">
                        <div className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Role</div>
                        <div className="text-white font-bold uppercase text-xs">{profile.role || 'N/A'}</div>
                    </div>
                    <div className="bg-black p-3 border border-slate-800 rounded">
                        <div className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Level</div>
                        <div className="text-amber-500 font-bold uppercase text-xs">{profile.proficiencyLevel || 'NOVICE'}</div>
                    </div>
                </div>

                <button 
                    onClick={() => setIsEditing(true)}
                    className="w-full py-3 border border-slate-700 hover:border-amber-500 text-slate-400 hover:text-white font-bold uppercase tracking-widest text-xs rounded transition-colors flex items-center justify-center gap-2"
                >
                    <Edit2 size={12} /> EDIT PROFILE
                </button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};
