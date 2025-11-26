
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Badge, Level, GamificationState } from '../types';
import { MAVE_BADGES, XP_LEVELS } from '../constants';
import { useAuth } from './AuthContext';

interface GamificationContextType {
  state: GamificationState;
  addXp: (amount: number) => void;
  unlockBadge: (badgeId: string) => void;
  checkLevelUp: () => void;
  incrementStreak: () => void;
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

export const GamificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { userProfile } = useAuth();
  
  // Initialize state, ideally fetch from DB in useEffect
  const [state, setState] = useState<GamificationState>({
    userXp: 1200, // Mock start
    currentLevel: XP_LEVELS[0],
    earnedBadges: [],
    streak: 3,
    dailyProgress: 0
  });

  useEffect(() => {
    // Here we would fetch gamification data from Supabase/LocalStorage
    // For now, we use local state initialization
    checkLevelUp();
  }, [state.userXp]);

  const checkLevelUp = () => {
    const newLevel = XP_LEVELS.find(
      l => state.userXp >= l.minXp && state.userXp <= l.maxXp
    );
    
    if (newLevel && newLevel.id !== state.currentLevel.id) {
      setState(prev => ({ ...prev, currentLevel: newLevel }));
      // Could trigger a toast here
      console.log(`LEVEL UP! Welcome to ${newLevel.name.en}`);
    }
  };

  const addXp = (amount: number) => {
    setState(prev => ({ ...prev, userXp: prev.userXp + amount }));
  };

  const unlockBadge = (badgeId: string) => {
    if (!state.earnedBadges.includes(badgeId)) {
      setState(prev => ({ ...prev, earnedBadges: [...prev.earnedBadges, badgeId] }));
      // Trigger celebration toast
    }
  };

  const incrementStreak = () => {
    // Logic to check last login date would go here
    setState(prev => ({ ...prev, streak: prev.streak + 1 }));
  };

  return (
    <GamificationContext.Provider value={{ state, addXp, unlockBadge, checkLevelUp, incrementStreak }}>
      {children}
    </GamificationContext.Provider>
  );
};

export const useGamification = () => {
  const context = useContext(GamificationContext);
  if (context === undefined) {
    throw new Error('useGamification must be used within a GamificationProvider');
  }
  return context;
};
