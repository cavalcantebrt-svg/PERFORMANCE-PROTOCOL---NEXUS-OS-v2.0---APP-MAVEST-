
import { createClient } from '@supabase/supabase-js';
import { SupabaseSession, SupabaseUser, Task, UserProfile } from '../types';

// --- CONFIGURATION ---
const SUPABASE_URL = 'https://zauqgepllizqtxqommvc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InphdXFnZXBsbGl6cXR4cW9tbXZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5MzQ4NzUsImV4cCI6MjA3OTUxMDg3NX0.fFcjJomxuPZ3u0E78L-5HnBbBPQCYm_Dm0FBruSjsxQ';

// Robust Client Initialization
let supabaseClient: any;
try {
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true }
    });
} catch (e) {
    console.warn("Supabase client init failed, using pure mock.", e);
    supabaseClient = { auth: {}, from: () => ({ select: () => ({}), insert: () => ({}), update: () => ({}) }) };
}
export const supabase = supabaseClient;

// --- LOCAL STORAGE HELPERS ---
const getLocalStore = (key: string) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (e) { return null; }
};

const setLocalStore = (key: string, value: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) { console.error("Local store failed", e); }
};

// --- AUTH SERVICES ---

export const signIn = async (email: string, password: string): Promise<{ session: any, error: any }> => {
  // Try to find existing mock user to PREVENT PROFILE RESET
  const mockUsers = getLocalStore('mock_users') || {};
  let userId = mockUsers[email];
  
  if (!userId) {
      userId = 'user-' + Date.now();
      mockUsers[email] = userId;
      setLocalStore('mock_users', mockUsers);
  }

  const mockSession = {
      user: { id: userId, email, user_metadata: { full_name: 'User' } },
      access_token: 'mock-token-' + Date.now()
  };
  
  // Always save mock session for fallback
  setLocalStore('supabase.auth.token', mockSession);
  
  return { session: mockSession, error: null };
};

export const signUp = async (email: string, password: string, username: string): Promise<{ session: any, error: any }> => {
  return signIn(email, password); // Reuse logic for mock
};

export const signOut = async () => {
  localStorage.removeItem('supabase.auth.token');
  return { error: null };
};

// --- DATA SERVICES ---

export const fetchUserProfile = async (userId: string): Promise<Partial<UserProfile> | null> => {
  // ALWAYS USE LOCAL STORAGE IN THIS ENVIRONMENT
  // This bypasses connection errors completely
  const profiles = getLocalStore('mock_profiles') || {};
  const profile = profiles[userId];
  
  if (profile) {
      console.log("DEBUG: Fetched Profile", profile);
      return {
          username: profile.username || '',
          displayName: profile.displayName || profile.display_name || '',
          bio: profile.bio || '',
          avatarUrl: profile.avatarUrl || profile.avatar_url || '',
          borderColor: profile.borderColor || profile.border_color || '#f59e0b',
          accountId: profile.accountId || profile.account_id || userId.slice(0, 8).toUpperCase(),
          role: profile.role,
          goal: profile.goal,
          proficiencyLevel: profile.proficiencyLevel || 'NOVICE',
          // CRITICAL: Check multiple flag formats
          isProfileSetup: (profile.isProfileSetup === true) || (profile.is_profile_setup === true), 
          focus: profile.focus || '',
          language: profile.language || 'pt'
      } as UserProfile;
  }
  
  // Default empty profile if none exists
  return { 
      username: '', 
      isProfileSetup: false, 
      proficiencyLevel: 'NOVICE',
      language: 'pt'
  };
};

export const updateUserProfile = async (updates: Partial<UserProfile>) => {
  const mock = getLocalStore('supabase.auth.token');
  if(!mock?.user?.id) return;
  const userId = mock.user.id;

  const profiles = getLocalStore('mock_profiles') || {};
  profiles[userId] = { ...(profiles[userId] || {}), ...updates };
  setLocalStore('mock_profiles', profiles);
};

export const completeProfileSetup = async (data: {
  username: string;
  displayName: string;
  role: string;
  goal: string;
  avatarUrl: string;
  borderColor: string;
  language: string;
}) => {
  const mock = getLocalStore('supabase.auth.token');
  if(!mock?.user?.id) throw new Error("No session");
  const userId = mock.user.id;

  const profiles = getLocalStore('mock_profiles') || {};
  
  // SAVE SYNCHRONOUSLY
  profiles[userId] = { 
      ...(profiles[userId] || {}), 
      ...data,
      user_id: userId,
      is_profile_setup: true, // DB style
      isProfileSetup: true,   // App style (Safety net)
      updated_at: new Date().toISOString(),
  };
  
  setLocalStore('mock_profiles', profiles);
  console.log("DEBUG: Profile Setup Saved", profiles[userId]);
  return { error: null };
};

export const uploadAvatar = async (file: File): Promise<string | null> => {
  // Base64 Fallback
  return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
  });
};

export const fetchTasks = async (): Promise<Task[]> => {
  return getLocalStore('mock_tasks') || [];
};

export const createTask = async (text: string, status: Task['status']): Promise<Task | null> => {
  const tasks = getLocalStore('mock_tasks') || [];
  const newTask = { id: Date.now().toString(), text, status };
  tasks.push(newTask);
  setLocalStore('mock_tasks', tasks);
  return newTask;
};
