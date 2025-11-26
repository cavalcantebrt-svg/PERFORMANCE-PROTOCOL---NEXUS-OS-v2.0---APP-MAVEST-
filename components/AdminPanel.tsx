
import React from 'react';
import { Users, ShieldAlert, Activity, Lock } from 'lucide-react';
import { LEADERBOARD_DATA } from '../constants';

interface Props {
  onClose: () => void;
}

export const AdminPanel: React.FC<Props> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center p-6">
      <div className="bg-slate-950 w-full max-w-4xl h-[80vh] border border-red-900 flex flex-col shadow-[0_0_50px_rgba(220,38,38,0.2)]">
        
        {/* Header */}
        <div className="bg-red-950/20 border-b border-red-900/50 p-6 flex justify-between items-center">
            <div className="flex items-center gap-4 text-red-500">
                <ShieldAlert size={32} />
                <div>
                    <h1 className="font-black uppercase tracking-widest text-xl">MAVE ADMIN CONSOLE</h1>
                    <p className="text-[10px] font-mono">RESTRICTED ACCESS // LEVEL 5 CLEARANCE</p>
                </div>
            </div>
            <button onClick={onClose} className="text-red-500 hover:text-white font-mono text-xs">[CLOSE]</button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4 p-6 border-b border-slate-900">
            <div className="bg-black border border-slate-800 p-4">
                <div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2">TOTAL USERS</div>
                <div className="text-2xl font-mono text-white">1,248</div>
            </div>
            <div className="bg-black border border-slate-800 p-4">
                <div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2">ACTIVE TODAY</div>
                <div className="text-2xl font-mono text-green-500">342</div>
            </div>
            <div className="bg-black border border-slate-800 p-4">
                <div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2">REVENUE (ARR)</div>
                <div className="text-2xl font-mono text-amber-500">$124k</div>
            </div>
        </div>

        {/* User Table */}
        <div className="flex-1 overflow-y-auto p-6">
            <h3 className="text-white font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                <Users size={16} /> USER DIRECTORY
            </h3>
            <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-slate-500 font-mono">
                    <tr>
                        <th className="p-3">ID</th>
                        <th className="p-3">NAME</th>
                        <th className="p-3">ROLE</th>
                        <th className="p-3">XP</th>
                        <th className="p-3">ACTIONS</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                    {LEADERBOARD_DATA.map((user, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/50 transition-colors text-slate-300">
                            <td className="p-3 font-mono">{user.id.substring(0,4)}...</td>
                            <td className="p-3 font-bold">{user.name}</td>
                            <td className="p-3">
                                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${user.role === 'Founder' ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-800 text-slate-400'}`}>
                                    {user.role}
                                </span>
                            </td>
                            <td className="p-3 font-mono">{user.xp}</td>
                            <td className="p-3">
                                <button className="text-red-500 hover:text-white mr-2">BAN</button>
                                <button className="text-amber-500 hover:text-white">PROMOTE</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        {/* Footer */}
        <div className="p-4 bg-black border-t border-slate-900 text-center text-[10px] text-slate-600 font-mono">
            SYSTEM LOG: USER_ADMIN ACCESSED DATABASE AT {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};
