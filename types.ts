
export type Language = 'en' | 'pt' | 'zh' | 'es' | 'de' | 'fr';

export type AppView = 'LAUNCHER' | 'COMPASSO' | 'STUDIO_FLOW' | 'TRAFFIC_PILOT' | 'PROFIT_MIND' | 'NEXUS';
export type NavTab = 'JOURNEY' | 'LEARN' | 'MANAGE' | 'MENTOR';
export type AppOverlay = 'MINI_CANVAS' | 'SETTINGS' | null;
export type AuthView = 'LOGIN' | 'REGISTER';

export interface SupabaseUser {
  id: string;
  email?: string;
  user_metadata?: {
    username?: string;
    full_name?: string;
  };
}

export interface SupabaseSession {
  user: SupabaseUser;
  access_token: string;
}

export interface UserProfile {
  role?: 'FOUNDER' | 'MARKETER' | 'CREATOR' | 'ADMIN'; // Added ADMIN
  focus: string; // derived from niche
  goal?: 'SELL' | 'ORGANIZE' | 'SCALE'; 
  proficiencyLevel: 'NOVICE' | 'INTERMEDIATE' | 'ADVANCED';
  username?: string;
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  borderColor?: string;
  accountId?: string;
  isProfileSetup: boolean;
  language?: Language;
}

export interface AppMetadata {
  id: AppView;
  name: string;
  icon: string; // Icon name from lucide-react
  description: Record<Language, string>;
  status: 'active' | 'locked' | 'coming_soon' | 'completed';
  stars?: number; // 0-3
}

export interface Card {
  id: number;
  text: Record<Language, string>;
  category: 'Preferences' | 'Lifestyle' | 'Skills' | 'Values';
  attribute: string;
}

export interface SwipeResult {
  cardId: number;
  direction: 'left' | 'right';
  attribute: string;
}

export interface Archetype {
  name: Record<Language, string>;
  description: Record<Language, string>;
  attributes: string[];
  score?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export interface BingoItem {
  id: number;
  label: Record<Language, string>; 
  dynamicLabel?: string; 
  checked: boolean;
}

export interface Competitor {
  id: number;
  name: string;
  description: string;
  url: string; 
  isRevealed: boolean;
  isLoading: boolean;
}

export interface IdentityReport {
  niche: string;
  subNiche: string;
  commonEnemy: string;
  avatarProfile: string;
  voiceTone: string;
  experienceLevel: string;
  archetypes: { name: string; score: number }[];
  rationale: string;
}

export enum AppStep {
  ONBOARDING = 'ONBOARDING',
  NICHE_INPUT = 'NICHE_INPUT',
  DECK_SWIPE = 'DECK_SWIPE',
  RESULTS_PREVIEW = 'RESULTS_PREVIEW',
  PERSONA_CHAT = 'PERSONA_CHAT',
  MARKET_BINGO = 'MARKET_BINGO',
  FINAL_REPORT = 'FINAL_REPORT',
}

export interface NicheOption {
  title: string;
  description: string;
  type: 'BROAD' | 'SEGMENTED' | 'BLUE_OCEAN';
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  role: string;
  xp: number;
  avatar: string;
  isUser: boolean;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  timestamp: string;
  device: string;
  status: 'SUCCESS' | 'WARNING';
}

export interface AppState {
  view: AppView;
  activeTab: NavTab;
  activeOverlay: AppOverlay;
  step: AppStep; 
  language: Language;
  userProfile: UserProfile | null;
  refinedNiche: string | null; 
  swipes: SwipeResult[];
  topArchetypes: Archetype[];
  chatHistory: ChatMessage[];
  bingoState: BingoItem[];
  finalReport: IdentityReport | null;
  userXp: number;
  completedApps: AppView[];
  tasks: Task[];
  auditLog: AuditLogEntry[];
  session: SupabaseSession | null; 
}

export interface CelebrationData {
  title: string;
  message: string;
  xpGained: number;
  stars: number;
}

// --- STUDIO FLOW TYPES ---

export type BlockType = 'HOOK' | 'STORY' | 'VALUE' | 'CTA' | 'CONTEXT';

export interface ContentBlock {
  id: string;
  type: BlockType;
  label: Record<Language, string>;
  placeholder: Record<Language, string>;
  userInput: string;
}

export interface PostTemplate {
  id: string;
  name: Record<Language, string>;
  description: Record<Language, string>;
  blocks: ContentBlock[];
}

export interface ViralAnalysis {
  score: number;
  feedback: string[];
}

// --- NEW MODULE TYPES ---

export interface Lesson {
  id: string;
  title: string;
  duration: string; 
  type: 'VIDEO' | 'ARTICLE';
  category: string;
  xpReward: number;
  thumbnailColor: string; 
}

export interface ActionCard {
  id: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  tool: 'MINI_CANVAS' | 'TACTICAL_BOARD' | 'STUDIO_FLOW';
  completed: boolean;
}

export interface Task {
  id: string;
  text: string;
  status: 'TODO' | 'DOING' | 'DONE';
}

// --- COURSE / PERFORMANCE TYPES ---

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface SubLessonCard {
  id: string;
  title: string;
  content: string; 
  bulletPoints?: string[];
}

export interface CourseSubLesson {
  id: string;
  title: string;
  content: string;
  cards: SubLessonCard[];
  quiz: QuizQuestion; 
  xpReward: number;
}

export interface CourseLesson {
  id: string;
  title: string;
  subLessons: CourseSubLesson[];
  quiz: QuizQuestion[]; 
  xpReward: number;
}

export interface CourseClass {
  id: string;
  title: string;
  lessons: CourseLesson[];
  quiz: QuizQuestion[]; 
  xpReward: number;
}

export interface CourseModule {
  id: string;
  title: string;
  classes: CourseClass[];
  quiz: QuizQuestion[]; 
  xpReward: number;
}

export interface CourseStructure {
  id: string;
  title: string;
  modules: CourseModule[];
}

// --- GAMIFICATION TYPES (SOCIAL ASCENT PATTERN) ---

export interface Badge {
  id: string;
  name: Record<Language, string>;
  description: Record<Language, string>;
  icon: string;
  xpThreshold: number;
}

export interface Level {
  id: number;
  name: Record<Language, string>;
  minXp: number;
  maxXp: number;
}

export interface GamificationState {
  userXp: number;
  currentLevel: Level;
  earnedBadges: string[]; // badge IDs
  streak: number;
  dailyProgress: number; // sub-lessons completed today
}
