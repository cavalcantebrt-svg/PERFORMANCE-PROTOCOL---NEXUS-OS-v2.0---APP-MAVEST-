import React, { useState, useRef, useEffect } from 'react';
import { createConsultantChat } from '../services/geminiService';
import { Language, ChatMessage } from '../types';
import { UI_TEXT } from '../constants';
import { Send, User, Sparkles, Briefcase } from 'lucide-react';
import { Chat } from "@google/genai";

interface Props {
  niche: string | null;
  language: Language;
}

export const ConsultantAI: React.FC<Props> = ({ niche, language }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatSession = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);
  const t = UI_TEXT[language];

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    chatSession.current = createConsultantChat(niche, language);
  }, [niche, language]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
        if (!chatSession.current) chatSession.current = createConsultantChat(niche, language);
        
        const result = await chatSession.current.sendMessage({ message: userMsg.text });
        const text = result.text;
        if (text) {
            setMessages(prev => [...prev, { id: Date.now().toString() + 'ai', role: 'model', text }]);
        }
    } catch (e) {
        console.error(e);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950">
      {/* Header */}
      <div className="p-4 border-b border-slate-900 bg-black flex items-center gap-4 shadow-sm">
        <div className="p-2 bg-amber-500/10 border border-amber-500 rounded-full">
            <Briefcase className="text-amber-500 w-5 h-5" />
        </div>
        <div>
            <h2 className="text-white font-black uppercase text-sm tracking-widest">{t.mentorTitle}</h2>
            <p className="text-slate-500 text-[10px] font-mono uppercase tracking-wider">{t.mentorDesc}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 && (
            <div className="text-center text-slate-600 mt-20 px-10">
                <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p className="font-mono text-xs uppercase tracking-widest">Awaiting strategic inquiry...</p>
            </div>
        )}
        {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-lg text-sm leading-relaxed ${
                    msg.role === 'user' 
                    ? 'bg-slate-800 text-white rounded-br-none' 
                    : 'bg-black border border-slate-800 text-slate-300 rounded-bl-none shadow-lg'
                }`}>
                    {msg.text}
                </div>
            </div>
        ))}
        {isLoading && (
            <div className="flex justify-start">
                <div className="bg-black border border-slate-800 px-4 py-3 rounded-lg flex gap-1">
                    <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce delay-100"></span>
                    <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce delay-200"></span>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-black border-t border-slate-900 pb-24 md:pb-4">
         <div className="flex gap-2">
            <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={t.askMentor}
                className="flex-1 bg-slate-900 text-white text-sm p-4 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all font-sans"
            />
            <button 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="bg-amber-500 hover:bg-amber-400 text-black p-4 rounded-lg transition-colors disabled:opacity-50"
            >
                <Send size={20} />
            </button>
         </div>
      </div>
    </div>
  );
};