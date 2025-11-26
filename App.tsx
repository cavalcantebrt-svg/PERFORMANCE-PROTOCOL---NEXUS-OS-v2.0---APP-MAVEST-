import React, { useState, useEffect } from 'react';
import { AppState, AppStep, SwipeResult, ChatMessage, BingoItem, AppView, IdentityReport, CelebrationData, NavTab, Task, AppOverlay, UserProfile } from './types';
import { CARDS, ARCHETYPES, UI_TEXT, LEADERBOARD_DATA } from './constants';
import { fetchTasks } from './services/supabaseClient';
import { Launcher } from './components/Launcher';
import { Onboarding } from './components/Onboarding';
import { NicheRefiner } from './components/NicheRefiner';
import { DeckSwipe } from './components/DeckSwipe';
import { ResultsPreview } from './components/ResultsPreview';
import { PersonaChat } from './components/PersonaChat';
import { MarketBingo } from './components/MarketBingo';
import { FinalReport } from './components/FinalReport';
import { StudioFlow } from './components/StudioFlow';
import { Confetti } from './components/Confetti';
import { CoursePlayer } from './components/CoursePlayer';
import { ConsultantAI } from './components/ConsultantAI';
import { ActionCenter } from './components/ActionCenter';
import { Leaderboard } from './components/Leaderboard';
import { MiniCanvas } from './components/MiniCanvas';
import { SettingsModal } from './components/SettingsModal';
import { AuthScreen } from './components/AuthScreen';
import { Profile } from './components/Profile';
import { AdminPanel } from './components/AdminPanel';
import { ProfileSetup } from './components/ProfileSetup';
import { Settings, Grid, ShieldCheck, Flame, Trophy, Target, Map, BookOpen, Briefcase, Layout, LogOut, Loader2, User, Lock } from 'lucide-react';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { GamificationProvider, useGamification } from './contexts/GamificationContext';

const MainApp: React.FC = () => {
  const { session, userProfile, loading, isProfileSetup, isAdmin, refreshProfile, logout } = useAuth();
  const { state: gameState, addXp } = useGamification();

  // ... State definitions ...
  const [state, setState] = useState<AppState>({
    view: 'LAUNCHER',
    activeTab: 'JOURNEY',
    activeOverlay: null,
    step: AppStep.ONBOARDING,
    language: 'pt',
    userProfile: null,
    refinedNiche: null,
    swipes: [],
    topArchetypes: [],
    chatHistory: [],
    bingoState: [],
    finalReport: null,
    userXp: 0, 
    completedApps: [],
    tasks: [], 
    auditLog: [], 
    session: null, 
  });

  // Initialize Language from Profile
  useEffect(() => {
      if (userProfile?.language && userProfile.language !== state.language) {
          setState(prev => ({ ...prev, language: userProfile.language as any }));
      }
  }, [userProfile]);

  // ... UI State ...
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [unlockedApps, setUnlockedApps] = useState<AppView[]>(['COMPASSO']);
  const [showCelebration, setShowCelebration] = useState<CelebrationData | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  // ... Logic ...
  useEffect(() => {
    const loadData = async () => {
        const tasks = await fetchTasks();
        setState(prev => ({ ...prev, tasks }));
    };
    if (session) loadData();
  }, [session]);

  const handleAppSelect = (appId: AppView) => setState(prev => ({ ...prev, view: appId }));
  const returnToLauncher = () => setState(prev => ({ ...prev, view: 'LAUNCHER' }));
  const handleTabChange = (tab: NavTab) => setState(prev => ({ ...prev, activeTab: tab }));
  const handleOverlay = (overlay: AppOverlay) => setState(prev => ({ ...prev, activeOverlay: overlay }));
  const handleTasksUpdate = (tasks: Task[]) => setState(prev => ({ ...prev, tasks }));
  const handleNavigateToStudio = () => setState(prev => ({ ...prev, view: 'STUDIO_FLOW', activeTab: 'JOURNEY' }));
  
  const completeNicheRefiner = (niche: string) => { setState(prev => ({ ...prev, refinedNiche: niche, step: AppStep.DECK_SWIPE })); addXp(50); };
  const completeDeck = (swipes: SwipeResult[]) => { setState(prev => ({ ...prev, swipes, step: AppStep.RESULTS_PREVIEW })); addXp(100); }; // Simplified scoring logic for brevity
  const startChat = () => setState(prev => ({ ...prev, step: AppStep.PERSONA_CHAT }));
  const completeChat = (history: ChatMessage[]) => { setState(prev => ({ ...prev, chatHistory: history, step: AppStep.MARKET_BINGO })); addXp(150); };
  const completeBingo = (items: BingoItem[]) => { setState(prev => ({ ...prev, bingoState: items, step: AppStep.FINAL_REPORT })); addXp(100); };
  const handleCompassoCompletion = (report: IdentityReport) => {
    setUnlockedApps(prev => [...new Set([...prev, 'STUDIO_FLOW'])] as AppView[]);
    setState(prev => ({ 
      ...prev, 
      finalReport: report, 
      completedApps: [...new Set([...prev.completedApps, 'COMPASSO'])] as AppView[] 
    }));
    setShowConfetti(true);
  };
  const setLanguage = (lang: any) => setState(prev => ({ ...prev, language: lang }));
  const t = UI_TEXT[state.language];

  // --- RENDER GATEKEEPERS ---
  
  // 1. Loading
  if (loading) {
      return <div className="min-h-screen bg-black flex items-center justify-center text-amber-500 font-mono text-xs">INITIALIZING...</div>;
  }

  // 2. Auth
  if (!session) {
      return <AuthScreen onAuthSuccess={refreshProfile} />;
  }

  // 3. Identity Card (Profile Setup)
  if (!isProfileSetup) {
      return <ProfileSetup onComplete={refreshProfile} />;
  }

  // 4. Main Application
  const renderContent = () => {
      if (state.activeTab === 'JOURNEY') {
          if (state.view === 'LAUNCHER') {
              return <Launcher onSelectApp={handleAppSelect} language={state.language} setLanguage={setLanguage} unlockedApps={unlockedApps} completedApps={state.completedApps} onAction={(action) => { if (action === 'MINI_CANVAS') handleOverlay('MINI_CANVAS'); if (action === 'TACTICAL_BOARD') handleTabChange('MANAGE'); }} />;
          }
          if (state.view === 'COMPASSO') {
              return (
                <>
                    {state.step === AppStep.ONBOARDING && <Onboarding onStart={() => setState(p => ({...p, step: AppStep.NICHE_INPUT}))} language={state.language} setLanguage={setLanguage} />}
                    {state.step === AppStep.NICHE_INPUT && <NicheRefiner onComplete={completeNicheRefiner} language={state.language} />}
                    {state.step === AppStep.DECK_SWIPE && <DeckSwipe cards={CARDS} onComplete={completeDeck} language={state.language} />}
                    {state.step === AppStep.RESULTS_PREVIEW && <ResultsPreview archetypes={state.topArchetypes.length > 0 ? state.topArchetypes : ARCHETYPES.slice(0,3)} onContinue={startChat} language={state.language} />}
                    {state.step === AppStep.PERSONA_CHAT && <PersonaChat archetype={state.topArchetypes[0] || ARCHETYPES[0]} onComplete={completeChat} language={state.language} niche={state.refinedNiche} />}
                    {state.step === AppStep.MARKET_BINGO && <MarketBingo onComplete={completeBingo} language={state.language} niche={state.refinedNiche} />}
                    {state.step === AppStep.FINAL_REPORT && <FinalReport state={state} onTransmit={handleCompassoCompletion} />}
                </>
              );
          }
          if (state.view === 'STUDIO_FLOW') return <StudioFlow identityReport={state.finalReport} language={state.language} onBack={returnToLauncher} />;
      }
      if (state.activeTab === 'LEARN') return <CoursePlayer />;
      if (state.activeTab === 'MANAGE') return <ActionCenter language={state.language} tasks={state.tasks} setTasks={handleTasksUpdate} onOpenMiniCanvas={() => handleOverlay('MINI_CANVAS')} onNavigateToStudio={handleNavigateToStudio} />;
      if (state.activeTab === 'MENTOR') return <ConsultantAI niche={state.refinedNiche} language={state.language} />;
      return null;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans overflow-hidden flex flex-col">
      {showConfetti && <Confetti />}
      {state.activeOverlay === 'MINI_CANVAS' && <MiniCanvas onClose={() => handleOverlay(null)} />}
      {isProfileOpen && userProfile && <Profile profile={userProfile} onClose={() => setIsProfileOpen(false)} onUpdate={refreshProfile} />}
      {isAdminOpen && isAdmin && <AdminPanel onClose={() => setIsAdminOpen(false)} />}
      {showLeaderboard && <Leaderboard data={LEADERBOARD_DATA} onClose={() => setShowLeaderboard(false)} />}

      {/* Header */}
      <div className="h-16 border-b border-slate-900 flex items-center justify-between px-4 bg-black z-40 relative shadow-lg shrink-0">
            <div className="flex items-center gap-4">
                {state.view !== 'LAUNCHER' && state.activeTab === 'JOURNEY' && <button onClick={returnToLauncher} className="p-2 text-slate-500"><Grid size={20} /></button>}
                <div className="flex items-center gap-2 cursor-pointer bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
                    <ShieldCheck className="text-amber-500 w-4 h-4" />
                    <span className="text-amber-500 font-black text-xs font-mono">{gameState.userXp} XP</span>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <button onClick={() => setIsProfileOpen(true)} className="p-1 text-amber-500 border border-amber-500/50 rounded-full hover:bg-amber-500/10 transition-colors">
                    {userProfile?.avatarUrl ? <img src={userProfile.avatarUrl} className="w-7 h-7 rounded-full object-cover" style={{ borderColor: userProfile.borderColor }} /> : <User size={20} />}
                </button>
                <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-slate-600 hover:text-white"><Settings size={20} /></button>
                <button onClick={logout} className="p-2 text-red-900 hover:text-red-500"><LogOut size={20} /></button>
            </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-screen-xl mx-auto w-full relative overflow-hidden flex flex-col bg-slate-950">
        {isSettingsOpen && <SettingsModal language={state.language} setLanguage={setLanguage} onClose={() => setIsSettingsOpen(false)} />}
        <div className="flex-1 relative overflow-hidden flex flex-col">{renderContent()}</div>
      </div>

      {/* Bottom Nav */}
      <div className="h-16 bg-black border-t border-slate-900 flex justify-around items-center px-4 max-w-screen-xl mx-auto w-full relative z-50 shrink-0">
         {['JOURNEY', 'LEARN', 'MANAGE', 'MENTOR'].map(tab => (
             <button key={tab} onClick={() => handleTabChange(tab as NavTab)} className={`flex flex-col items-center justify-center w-full py-3 transition-all ${state.activeTab === tab ? 'text-amber-500 border-t-2 border-amber-500 bg-amber-500/5' : 'text-slate-600 hover:text-slate-400'}`}>
                {tab === 'JOURNEY' && <Map size={20} />}
                {tab === 'LEARN' && <BookOpen size={20} />}
                {tab === 'MANAGE' && <Layout size={20} />}
                {tab === 'MENTOR' && <Briefcase size={20} />}
                <span className="text-[8px] font-bold uppercase tracking-widest mt-1">{t[`tab${tab.charAt(0) + tab.slice(1).toLowerCase()}` as keyof typeof t]}</span>
             </button>
         ))}
      </div>
    </div>
  );
}

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <GamificationProvider>
        <MainApp />
      </GamificationProvider>
    </AuthProvider>
  );
};