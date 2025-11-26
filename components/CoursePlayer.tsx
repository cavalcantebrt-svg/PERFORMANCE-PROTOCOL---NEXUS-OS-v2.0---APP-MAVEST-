
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Lock, Star, AlertCircle, CheckCircle2, RefreshCw, ShieldCheck, BookOpen } from 'lucide-react';
import { CourseStructure, CourseModule, CourseClass, CourseLesson, CourseSubLesson, QuizQuestion } from '../types';
import { PERFORMANCE_COURSE_DATA, UI_TEXT } from '../constants';
import { Confetti } from './Confetti';
import { useGamification } from '../contexts/GamificationContext';

type ViewState = 'MODULE_SELECT' | 'CLASS_SELECT' | 'LESSON_SELECT' | 'PLAYER' | 'QUIZ';

export const CoursePlayer: React.FC = () => {
  const { addXp } = useGamification();
  
  const [view, setView] = useState<ViewState>('MODULE_SELECT');
  const [activeModule, setActiveModule] = useState<CourseModule | null>(null);
  const [activeClass, setActiveClass] = useState<CourseClass | null>(null);
  const [activeLesson, setActiveLesson] = useState<CourseLesson | null>(null);
  const [activeSubLessonIndex, setActiveSubLessonIndex] = useState(0);
  
  // Progress State (Simple mock for session persistence)
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  
  // Quiz State
  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion | null>(null);
  const [quizType, setQuizType] = useState<'SUB' | 'LESSON' | 'CLASS' | 'MODULE' | null>(null);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizResult, setQuizResult] = useState<'SUCCESS' | 'FAILURE' | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  // --- Navigation Helpers ---

  const isLocked = (id: string) => {
    if (id === 'M1' || id === 'M1_C1' || id === 'M1_C1_L1' || id === 'M1_C1_L1_S1') return false;
    return !completedIds.includes(id) && !completedIds.includes(id + '_PREV'); 
  };

  const handleModuleSelect = (mod: CourseModule) => {
    setActiveModule(mod);
    setView('CLASS_SELECT');
  };

  const handleClassSelect = (cls: CourseClass) => {
    setActiveClass(cls);
    setView('LESSON_SELECT');
  };

  const handleLessonSelect = (lesson: CourseLesson) => {
    setActiveLesson(lesson);
    setActiveSubLessonIndex(0);
    setView('PLAYER');
  };

  // --- Quiz Logic (The Gate) ---

  const startQuiz = (question: QuizQuestion, type: 'SUB' | 'LESSON') => {
    setCurrentQuiz(question);
    setQuizType(type);
    setQuizAnswer(null);
    setQuizResult(null);
    setView('QUIZ');
  };

  const submitQuiz = () => {
    if (quizAnswer === null || !currentQuiz) return;

    if (quizAnswer === currentQuiz.correctIndex) {
      // Success
      setQuizResult('SUCCESS');
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    } else {
      // Failure
      setQuizResult('FAILURE');
    }
  };

  const handleGateSuccess = () => {
    if (!activeLesson || !quizType) return;

    if (quizType === 'SUB') {
      const currentSub = activeLesson.subLessons[activeSubLessonIndex];
      
      // Use Context to update XP
      addXp(currentSub.xpReward);
      
      setCompletedIds(prev => [...prev, currentSub.id]);

      if (activeSubLessonIndex < activeLesson.subLessons.length - 1) {
        setActiveSubLessonIndex(prev => prev + 1);
        setView('PLAYER');
      } else {
        if (activeLesson.quiz.length > 0) {
            startQuiz(activeLesson.quiz[0], 'LESSON');
        } else {
            finishLesson();
        }
      }
    } else if (quizType === 'LESSON') {
        finishLesson();
    }
  };

  const finishLesson = () => {
      if(!activeLesson) return;
      addXp(activeLesson.xpReward);
      setCompletedIds(prev => [...prev, activeLesson.id]);
      setView('LESSON_SELECT'); 
  };

  const handleGateFailure = () => {
    setQuizResult(null);
    setQuizAnswer(null);
    setView('PLAYER'); 
  };

  // --- Renderers ---

  if (view === 'MODULE_SELECT') {
    return (
      <div className="flex flex-col h-full bg-slate-950 p-6 overflow-y-auto">
        <h1 className="text-3xl font-black text-white uppercase tracking-tighter mb-8 border-l-4 border-amber-500 pl-4">
          PERFORMANCE PROTOCOL
        </h1>
        <div className="space-y-4">
          {PERFORMANCE_COURSE_DATA.modules.map((mod) => (
            <button
              key={mod.id}
              onClick={() => handleModuleSelect(mod)}
              className="w-full bg-black border border-slate-800 p-6 rounded-xl text-left hover:border-amber-500 transition-all group relative overflow-hidden"
            >
              <div className="flex justify-between items-center relative z-10">
                <div>
                  <h3 className="text-white font-black uppercase text-lg">{mod.title}</h3>
                  <p className="text-slate-500 text-xs font-mono mt-1">{mod.classes.length} CLASSES // {mod.xpReward} XP</p>
                </div>
                <ChevronRight className="text-slate-600 group-hover:text-amber-500 transition-colors" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'CLASS_SELECT') {
    return (
      <div className="flex flex-col h-full bg-slate-950 p-6 overflow-y-auto">
        <button onClick={() => setView('MODULE_SELECT')} className="text-slate-500 hover:text-white mb-6 text-xs font-bold uppercase tracking-widest">
          &larr; Back to Modules
        </button>
        <h2 className="text-2xl font-black text-amber-500 uppercase tracking-tight mb-8">
          {activeModule?.title}
        </h2>
        <div className="space-y-4">
          {activeModule?.classes.map((cls) => (
            <button
              key={cls.id}
              onClick={() => handleClassSelect(cls)}
              className="w-full bg-slate-900 border border-slate-800 p-6 rounded-xl text-left hover:bg-black hover:border-amber-500/50 transition-all"
            >
              <h3 className="text-white font-bold uppercase text-sm">{cls.title}</h3>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'LESSON_SELECT') {
    return (
      <div className="flex flex-col h-full bg-slate-950 p-6 overflow-y-auto">
        <button onClick={() => setView('CLASS_SELECT')} className="text-slate-500 hover:text-white mb-6 text-xs font-bold uppercase tracking-widest">
          &larr; Back to Classes
        </button>
        <h2 className="text-xl font-black text-white uppercase tracking-tight mb-2">{activeClass?.title}</h2>
        <p className="text-slate-500 text-xs font-mono mb-8">SELECT LESSON VECTOR</p>
        
        <div className="grid gap-4">
          {activeClass?.lessons.map((lesson) => {
             const isComplete = completedIds.includes(lesson.id);
             return (
                <button
                key={lesson.id}
                onClick={() => handleLessonSelect(lesson)}
                className={`p-6 border-l-4 text-left transition-all ${
                    isComplete 
                    ? 'bg-green-900/10 border-green-500' 
                    : 'bg-black border-slate-800 hover:border-amber-500'
                }`}
                >
                <div className="flex justify-between items-start">
                    <div>
                        <h4 className={`font-black uppercase text-sm mb-2 ${isComplete ? 'text-green-500' : 'text-white'}`}>{lesson.title}</h4>
                        <div className="flex gap-2">
                            {lesson.subLessons.map((_, i) => (
                                <div key={i} className={`w-8 h-1 rounded-full ${i < 99 ? 'bg-slate-800' : 'bg-amber-500'}`}></div>
                            ))}
                        </div>
                    </div>
                    {isComplete ? <CheckCircle2 className="text-green-500" size={18} /> : <Lock className="text-slate-700" size={18} />}
                </div>
                </button>
             );
          })}
        </div>
      </div>
    );
  }

  if (view === 'PLAYER' && activeLesson) {
    const subLesson = activeLesson.subLessons[activeSubLessonIndex];
    const progress = ((activeSubLessonIndex) / activeLesson.subLessons.length) * 100;

    return (
      <div className="flex flex-col h-full bg-black relative overflow-hidden">
        <div className="p-4 flex items-center justify-between border-b border-slate-900 z-10 bg-black/90 backdrop-blur">
            <button onClick={() => setView('LESSON_SELECT')} className="text-slate-500 hover:text-white">
                <Lock size={16} />
            </button>
            <div className="flex-1 mx-4 h-1 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="text-[10px] font-mono text-amber-500">{activeSubLessonIndex + 1}/{activeLesson.subLessons.length}</span>
        </div>

        <div className="flex-1 flex items-center justify-center p-6 relative">
            <AnimatePresence mode='wait'>
                <motion.div
                    key={subLesson.id}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -100 }}
                    className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-transparent"></div>
                    <div className="mb-6">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] bg-black px-2 py-1">
                            CARD {activeSubLessonIndex + 1}
                        </span>
                    </div>
                    <h3 className="text-2xl font-black text-white uppercase mb-6 leading-tight">
                        {subLesson.title}
                    </h3>
                    <p className="text-lg text-slate-300 leading-relaxed font-medium">
                        {subLesson.content}
                    </p>
                    {subLesson.cards[0].content !== subLesson.content && (
                         <div className="mt-4 p-4 bg-black border border-slate-800 text-xs text-slate-400 font-mono">
                             {subLesson.cards[0].content}
                         </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>

        <div className="p-6 pb-24 border-t border-slate-900 bg-black z-10">
            <button
                onClick={() => startQuiz(subLesson.quiz, 'SUB')}
                className="w-full py-5 bg-amber-500 hover:bg-amber-400 text-black font-black uppercase tracking-[0.2em] rounded-full shadow-[0_0_30px_rgba(245,158,11,0.3)] flex items-center justify-center gap-2 group"
            >
                VERIFY KNOWLEDGE <ChevronRight className="group-hover:translate-x-1 transition-transform" />
            </button>
        </div>
      </div>
    );
  }

  if (view === 'QUIZ' && currentQuiz) {
    return (
      <div className="flex flex-col h-full bg-slate-950 p-6 relative">
        {showConfetti && <Confetti />}
        
        <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
            {quizResult === 'SUCCESS' ? (
                <div className="text-center animate-in zoom-in duration-300">
                    <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_50px_rgba(34,197,94,0.5)]">
                        <ShieldCheck size={48} className="text-black" />
                    </div>
                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-4">GATE OPENED</h2>
                    <p className="text-green-500 font-mono text-sm uppercase tracking-widest mb-8">KNOWLEDGE VERIFIED</p>
                    <button 
                        onClick={handleGateSuccess}
                        className="w-full py-4 bg-white text-black font-black uppercase tracking-widest"
                    >
                        PROCEED
                    </button>
                </div>
            ) : quizResult === 'FAILURE' ? (
                <div className="text-center animate-in shake duration-300">
                    <div className="w-24 h-24 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_50px_rgba(239,68,68,0.5)]">
                        <Lock size={48} className="text-black" />
                    </div>
                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-4">ACCESS DENIED</h2>
                    <p className="text-red-500 font-mono text-sm uppercase tracking-widest mb-8">PROTOCOL FAILED. REVIEW REQUIRED.</p>
                    <button 
                        onClick={handleGateFailure}
                        className="w-full py-4 bg-slate-800 text-white font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-700"
                    >
                        <RefreshCw size={16} /> RESTART SEQUENCE
                    </button>
                </div>
            ) : (
                <>
                    <div className="mb-8">
                        <span className="text-amber-500 font-mono text-xs font-bold uppercase tracking-widest border border-amber-500 px-3 py-1 rounded-full">
                            SECURITY CHECK
                        </span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-8 leading-snug">
                        {currentQuiz.question}
                    </h3>
                    <div className="space-y-3">
                        {currentQuiz.options.map((opt, idx) => (
                            <button
                                key={idx}
                                onClick={() => setQuizAnswer(idx)}
                                className={`w-full p-5 text-left border-2 transition-all ${
                                    quizAnswer === idx 
                                    ? 'border-amber-500 bg-amber-500/10 text-white' 
                                    : 'border-slate-800 bg-black text-slate-400 hover:border-slate-600'
                                }`}
                            >
                                <span className="font-mono text-xs mr-4 text-slate-600">0{idx + 1}</span>
                                <span className="font-bold uppercase text-sm">{opt}</span>
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={submitQuiz}
                        disabled={quizAnswer === null}
                        className="w-full mt-12 py-5 bg-white disabled:bg-slate-800 disabled:text-slate-600 text-black font-black uppercase tracking-[0.2em] transition-all"
                    >
                        SUBMIT ANSWER
                    </button>
                </>
            )}
        </div>
      </div>
    );
  }

  return null;
};
