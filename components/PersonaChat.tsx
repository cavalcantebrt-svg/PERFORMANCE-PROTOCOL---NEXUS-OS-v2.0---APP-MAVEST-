import React, { useEffect, useRef, useState } from 'react';
import { Archetype, ChatMessage, Language } from '../types';
import { createPersonaChat } from '../services/geminiService';
import { Send, Terminal, Cpu, Database, Target } from 'lucide-react';
import { Chat } from "@google/genai";
import { UI_TEXT } from '../constants';

interface Props {
  archetype: Archetype;
  onComplete: (history: ChatMessage[]) => void;
  language: Language;
  niche: string | null;
}

export const PersonaChat: React.FC<Props> = ({ archetype, onComplete, language, niche }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes
  const chatSession = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);
  const t = UI_TEXT[language];

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const initChat = async () => {
        setIsLoading(true);
        try {
            chatSession.current = createPersonaChat(archetype, niche, language);
            const result = await chatSession.current.sendMessage({ message: "Start the conversation now." });
            const text = result.text;
            if (text) {
                 setMessages([{ id: 'init', role: 'model', text }]);
            }
        } catch (e) {
            console.error("Chat init failed", e);
        } finally {
            setIsLoading(false);
        }
    };
    initChat();
  }, [archetype, niche, language]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !chatSession.current || isLoading) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const langContext = `[SYSTEM: User language: ${language === 'pt' ? 'Portuguese' : 'English'}. Reply in ${language === 'pt' ? 'Portuguese' : 'English'}.] \n\n ${userMsg.text}`;
      const result = await chatSession.current.sendMessage({ message: langContext });
      const text = result.text;
      if (text) {
        setMessages(prev => [...prev, { id: Date.now().toString() + 'ai', role: 'model', text }]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto bg-black border-x border-slate-900 shadow-2xl">
      {/* Header */}
      <div className="p-6 border-b border-slate-900 flex justify-between items-center bg-black sticky top-0 z-10">
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 border border-amber-500 bg-amber-500/10 flex items-center justify-center">
            <Cpu className="text-amber-500 w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
                <h3 className="font-black text-white text-sm uppercase tracking-[0.2em]">{t.simActive}</h3>
                {niche && (
                    <span className="text-[10px] bg-amber-500/20 text-amber-500 px-2 py-0.5 rounded font-black tracking-widest border border-amber-500/50">
                        {niche}
                    </span>
                )}
            </div>
            <p className="text-[10px] text-amber-500 font-mono tracking-widest flex items-center gap-2">
                <Target size={12} /> {t.extractGoal}
            </p>
          </div>
        </div>
        <div className={`font-mono font-bold text-3xl tracking-widest ${timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-slate-600'}`}>
          {formatTime(timeLeft)}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-slate-950/50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] p-6 text-sm font-medium leading-relaxed shadow-lg relative ${
                msg.role === 'user'
                  ? 'bg-slate-900 text-white border border-slate-800'
                  : 'bg-black text-amber-500 border border-amber-500/30 font-mono'
              }`}
            >
              {msg.role === 'model' && (
                  <div className="absolute -top-2 -left-2 bg-amber-500 text-black text-[8px] font-bold px-1 uppercase tracking-widest">
                      TARGET // {niche ? niche.split(' ').slice(0,2).join(' ') : 'CLIENT'}
                  </div>
              )}
              {msg.role === 'user' && (
                  <div className="absolute -top-2 -right-2 bg-slate-700 text-white text-[8px] font-bold px-1 uppercase tracking-widest">
                      OPERATOR
                  </div>
              )}
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-black px-6 py-4 border border-amber-500/30 flex gap-2 items-center">
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-sm animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-sm animate-bounce delay-100"></span>
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-sm animate-bounce delay-200"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Footer */}
      <div className="p-6 border-t border-slate-900 bg-black">
        {timeLeft === 0 ? (
           <button
           onClick={() => onComplete(messages)}
           className="w-full py-5 bg-amber-500 hover:bg-amber-400 text-black font-black uppercase tracking-[0.2em] text-sm transition-colors shadow-[0_0_30px_rgba(245,158,11,0.3)] flex items-center justify-center gap-3"
         >
           <Database size={18} /> {t.analyzeSession}
         </button>
        ) : (
          <div className="flex gap-0 relative border border-slate-800 focus-within:border-amber-500 transition-colors">
            <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Terminal size={18} className="text-slate-600" />
                </div>
                <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={t.typePlaceholder}
                className="w-full bg-black text-white rounded-none pl-12 pr-4 py-5 focus:outline-none font-mono text-sm placeholder-slate-700 uppercase"
                disabled={isLoading}
                />
            </div>
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="px-8 bg-slate-900 text-amber-500 hover:bg-amber-500 hover:text-black transition-all disabled:opacity-50 disabled:cursor-not-allowed border-l border-slate-800"
            >
              <Send size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};