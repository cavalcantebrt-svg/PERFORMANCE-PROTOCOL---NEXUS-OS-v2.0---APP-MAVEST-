
import React, { useState } from 'react';
import { Language, Task, ActionCard } from '../types';
import { UI_TEXT, MOCK_ACTION_CARDS } from '../constants';
import { CheckSquare, Square, PenTool, Layout, Plus, Trash2, Clapperboard } from 'lucide-react';

interface Props {
  language: Language;
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  onOpenMiniCanvas: () => void;
  onNavigateToStudio: () => void;
}

export const ActionCenter: React.FC<Props> = ({ language, tasks, setTasks, onOpenMiniCanvas, onNavigateToStudio }) => {
  const [newTask, setNewTask] = useState('');
  const [activeTab, setActiveTab] = useState<'CARDS' | 'KANBAN'>('CARDS');
  const t = UI_TEXT[language];

  const addTask = () => {
    if (!newTask.trim()) return;
    const task: Task = { id: Date.now().toString(), text: newTask, status: 'TODO' };
    setTasks([...tasks, task]);
    setNewTask('');
  };

  const moveTask = (id: string, newStatus: Task['status']) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, status: newStatus } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleExecute = (tool: ActionCard['tool']) => {
      if (tool === 'MINI_CANVAS') {
          onOpenMiniCanvas();
      } else if (tool === 'TACTICAL_BOARD') {
          setActiveTab('KANBAN');
      } else if (tool === 'STUDIO_FLOW') {
          onNavigateToStudio();
      }
  };

  // Simplified Kanban Column
  const KanbanColumn = ({ status, title }: { status: Task['status'], title: string }) => (
    <div className="flex-1 bg-slate-900/50 p-4 border border-slate-800 min-h-[300px] flex flex-col gap-3">
        <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2 border-b border-slate-800 pb-2">{title}</h4>
        {tasks.filter(t => t.status === status).map(task => (
            <div key={task.id} className="bg-black p-3 border border-slate-800 shadow-sm text-sm text-white group relative">
                {task.text}
                <div className="mt-3 flex justify-between items-center opacity-40 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => deleteTask(task.id)} className="text-red-500 hover:text-red-400"><Trash2 size={14} /></button>
                    <div className="flex gap-1">
                        {status !== 'TODO' && <button onClick={() => moveTask(task.id, 'TODO')} className="w-2 h-2 rounded-full bg-slate-600 hover:bg-slate-400" title="Todo"></button>}
                        {status !== 'DOING' && <button onClick={() => moveTask(task.id, 'DOING')} className="w-2 h-2 rounded-full bg-amber-600 hover:bg-amber-400" title="Doing"></button>}
                        {status !== 'DONE' && <button onClick={() => moveTask(task.id, 'DONE')} className="w-2 h-2 rounded-full bg-green-600 hover:bg-green-400" title="Done"></button>}
                    </div>
                </div>
            </div>
        ))}
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-slate-950 p-6 overflow-y-auto pb-24">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-black text-white uppercase tracking-tighter">{t.actionCenter}</h2>
        <div className="flex gap-2">
            <button 
                onClick={() => setActiveTab('CARDS')}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest border transition-colors ${activeTab === 'CARDS' ? 'bg-amber-500 text-black border-amber-500' : 'bg-black text-slate-500 border-slate-800'}`}
            >
                {t.actionCards}
            </button>
            <button 
                onClick={() => setActiveTab('KANBAN')}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest border transition-colors ${activeTab === 'KANBAN' ? 'bg-amber-500 text-black border-amber-500' : 'bg-black text-slate-500 border-slate-800'}`}
            >
                {t.kanbanTitle}
            </button>
        </div>
      </div>

      {activeTab === 'CARDS' && (
        <div className="grid gap-4">
            {MOCK_ACTION_CARDS.map(card => (
                <div key={card.id} className="bg-black border border-slate-800 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group hover:border-amber-500/50 transition-colors">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono uppercase">{card.tool.replace('_', ' ')}</span>
                            {!card.completed && <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>}
                        </div>
                        <h3 className="text-lg font-bold text-white uppercase tracking-tight">{card.title[language] || card.title['en']}</h3>
                        <p className="text-slate-500 text-xs mt-1 max-w-lg">{card.description[language] || card.description['en']}</p>
                    </div>
                    <button 
                        onClick={() => handleExecute(card.tool)}
                        className="px-6 py-3 bg-slate-900 border border-slate-800 text-white text-xs font-bold uppercase tracking-widest hover:bg-amber-500 hover:text-black transition-all flex items-center gap-2"
                    >
                        {card.tool === 'MINI_CANVAS' ? <PenTool size={14} /> : card.tool === 'STUDIO_FLOW' ? <Clapperboard size={14} /> : <Layout size={14} />}
                        {t.startAction}
                    </button>
                </div>
            ))}
        </div>
      )}

      {activeTab === 'KANBAN' && (
        <div className="flex flex-col h-full">
            <div className="flex gap-2 mb-6">
                <input 
                    type="text" 
                    value={newTask} 
                    onChange={(e) => setNewTask(e.target.value)} 
                    placeholder="New tactical task..."
                    onKeyDown={(e) => e.key === 'Enter' && addTask()}
                    className="flex-1 bg-black border border-slate-800 p-3 text-sm text-white focus:border-amber-500 outline-none"
                />
                <button onClick={addTask} className="bg-amber-500 text-black p-3 hover:bg-amber-400 transition-colors"><Plus size={20} /></button>
            </div>
            
            <div className="flex flex-col md:flex-row gap-4 overflow-x-auto pb-4">
                <KanbanColumn status="TODO" title={t.todo} />
                <KanbanColumn status="DOING" title={t.doing} />
                <KanbanColumn status="DONE" title={t.done} />
            </div>
        </div>
      )}
    </div>
  );
};
