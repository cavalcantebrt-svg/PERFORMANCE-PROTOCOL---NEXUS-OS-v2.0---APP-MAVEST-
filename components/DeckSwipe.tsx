import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { Card, SwipeResult, Language } from '../types';
import { UI_TEXT, CATEGORY_LABELS } from '../constants';

interface Props {
  cards: Card[];
  onComplete: (results: SwipeResult[]) => void;
  language: Language;
}

export const DeckSwipe: React.FC<Props> = ({ cards, onComplete, language }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<SwipeResult[]>([]);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-150, 0, 150], [0.5, 1, 0.5]);
  const bgParams = useTransform(x, [-150, 0, 150], ["rgba(255, 0, 0, 0.1)", "rgba(2, 6, 23, 1)", "rgba(245, 158, 11, 0.1)"]);
  const t = UI_TEXT[language];

  const handleSwipe = (direction: 'left' | 'right') => {
    const card = cards[currentIndex];
    const newResult: SwipeResult = {
      cardId: card.id,
      direction,
      attribute: card.attribute,
    };

    const newResults = [...results, newResult];
    setResults(newResults);

    if (currentIndex + 1 >= cards.length) {
      onComplete(newResults);
    } else {
      setCurrentIndex(prev => prev + 1);
      x.set(0);
    }
  };

  const onDragEnd = (_: any, info: PanInfo) => {
    if (info.offset.x > 100) {
      handleSwipe('right');
    } else if (info.offset.x < -100) {
      handleSwipe('left');
    }
  };

  const currentCard = cards[currentIndex];
  const progress = ((currentIndex) / cards.length) * 100;

  return (
    <div className="flex flex-col items-center justify-center h-full w-full max-w-md mx-auto p-6 bg-slate-950">
      {/* Progress Bar */}
      <div className="w-full h-0.5 bg-slate-800 mb-10 overflow-hidden">
        <div 
          className="h-full bg-amber-500 transition-all duration-300 ease-out shadow-[0_0_10px_rgba(245,158,11,0.5)]"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="relative w-full aspect-[3/4] mb-12">
        {currentCard && (
          <motion.div
            style={{ x, rotate, opacity, backgroundColor: bgParams }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={onDragEnd}
            className="absolute inset-0 bg-black border-2 border-amber-500 flex flex-col items-center justify-center p-8 text-center cursor-grab active:cursor-grabbing shadow-[0_0_40px_rgba(245,158,11,0.15)]"
          >
            {/* Card Decor */}
            <div className="absolute top-4 left-4 w-2 h-2 border border-amber-500"></div>
            <div className="absolute top-4 right-4 w-2 h-2 border border-amber-500"></div>
            <div className="absolute bottom-4 left-4 w-2 h-2 border border-amber-500"></div>
            <div className="absolute bottom-4 right-4 w-2 h-2 border border-amber-500"></div>

            <div className="mb-12 px-4 py-1 bg-amber-500/10 border border-amber-500 text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">
              {CATEGORY_LABELS[currentCard.category]?.[language] || currentCard.category}
            </div>
            
            <h3 className="text-2xl md:text-3xl font-black text-white leading-tight tracking-tight uppercase font-sans">
              {currentCard.text[language] || currentCard.text['en']}
            </h3>
            
            <div className="absolute bottom-12 flex w-full justify-between px-12 text-[10px] font-mono tracking-widest font-bold">
              <span className="text-slate-700 uppercase group-hover:text-red-500 transition-colors">{t.swipeNo}</span>
              <span className="text-amber-500 uppercase">{t.swipeYes}</span>
            </div>
          </motion.div>
        )}
        
        {/* Stack Effect Cards behind */}
        <div className="absolute inset-0 bg-slate-900 transform scale-95 translate-y-3 -z-10 border border-slate-800 opacity-60"></div>
        <div className="absolute inset-0 bg-slate-800 transform scale-90 translate-y-6 -z-20 border border-slate-800 opacity-30"></div>
      </div>

      {/* Controls */}
      <div className="flex gap-12">
        <button 
          onClick={() => handleSwipe('left')}
          className="p-6 rounded-full bg-black border border-slate-800 text-slate-500 hover:border-white hover:text-white hover:bg-slate-900 transition-all duration-300"
        >
          <X size={24} />
        </button>
        <button 
          onClick={() => handleSwipe('right')}
          className="p-6 rounded-full bg-amber-500 border border-amber-500 text-black hover:bg-amber-400 hover:scale-110 hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] transition-all duration-300"
        >
          <Check size={24} strokeWidth={4} />
        </button>
      </div>
      
      <p className="mt-8 text-slate-600 text-[10px] uppercase tracking-[0.2em] font-mono">{t.swipeInstruction}</p>
    </div>
  );
};