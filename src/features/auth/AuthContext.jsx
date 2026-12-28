import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { useRetroData } from '../../lib/RetroDataContext';
import { AVATAR_PRESETS } from '../../lib/artwork';

/**
 * AuthContext
 * -----------
 * Manages user session state for both live Supabase Auth and Demo Mode.
 * In Demo Mode, defaults to `pixelvortex` so evaluators can immediately
 * submit scores, post reviews, and edit profiles—while also supporting
 * Sign Out, quick mock-account switching, and new demo account creation.
 */

const SESSION_KEY = 'retroverse_demo_session_user';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { users, upsertUser, updateUserProfile } = useRetroData();
  const [activeUserId, setActiveUserId] = useState(() => {
    if (isSupabaseConfigured) return null;
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved === 'LOGGED_OUT') return null;
      return saved || 'user-1';
    } catch {
      return 'user-1';
    }
  });
  const [supabaseUser, setSupabaseUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  // Sync live Supabase Auth state when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data?.session?.user || null;
      setSupabaseUser(sessionUser);
      setActiveUserId(sessionUser?.id || null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user || null;
      setSupabaseUser(sessionUser);
      setActiveUserId(sessionUser?.id || null);
    });

    return () => listener?.subscription?.unsubscribe();
  }, []);

  // Derive the freshest profile record from RetroDataContext
  const currentUser = useMemo(() => {
    if (!activeUserId) return null;
    const found = users.find((u) => u.id === activeUserId);
    if (found) return found;
    if (supabaseUser) {
      return {
        id: supabaseUser.id,
        username: supabaseUser.user_metadata?.username || supabaseUser.email?.split('@')[0] || 'player',
        displayName: supabaseUser.user_metadata?.display_name || 'Arcade Player',
        email: supabaseUser.email,
        avatarUrl: AVATAR_PRESETS[0].url,
        bio: 'New challenger on RetroVerse.',
        joinedAt: supabaseUser.created_at,
        favoriteGameIds: [],
        badges: ['first-quarter'],
        totalPlays: 0,
        title: 'Challenger',
      };
    }
    return null;
  }, [activeUserId, users, supabaseUser]);

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const persistDemoSession = (userIdOrNull) => {
    try {
      localStorage.setItem(SESSION_KEY, userIdOrNull || 'LOGGED_OUT');
    } catch {
      // Ignore storage errors
    }
  };

  const login = useCallback(
    async (email, password) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { ok: false, error: error.message };
        setAuthModalOpen(false);
        return { ok: true };
      }

      const normalized = email.trim().toLowerCase();
      const matched = users.find(
        (u) => u.email?.toLowerCase() === normalized || u.username.toLowerCase() === normalized
      );

      if (!matched) {
        return { ok: false, error: 'No demo account matched that email or username. Try one of the quick login buttons below!' };
      }

      setActiveUserId(matched.id);
      persistDemoSession(matched.id);
      setAuthModalOpen(false);
      return { ok: true };
    },
    [users]
  );

  const signup = useCallback(
    async ({ email, password, username, displayName }) => {
      const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (cleanUsername.length < 3) {
        return { ok: false, error: 'Username must be at least 3 letters, numbers, or underscores.' };
      }

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username: cleanUsername, display_name: displayName.trim() || cleanUsername },
          },
        });
        if (error) return { ok: false, error: error.message };
        if (data?.user) {
          upsertUser({
            id: data.user.id,
            username: cleanUsername,
            displayName: displayName.trim() || cleanUsername,
            email,
            avatarUrl: AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)].url,
            bio: 'Fresh quarter dropped. Ready to climb the RetroVerse leaderboard!',
            joinedAt: new Date().toISOString(),
            favoriteGameIds: [],
            badges: ['first-quarter'],
            totalPlays: 0,
            title: 'Arcade Rookie',
          });
        }
        setAuthModalOpen(false);
        return { ok: true };
      }

      if (users.some((u) => u.username.toLowerCase() === cleanUsername)) {
        return { ok: false, error: 'That username is already taken in RetroVerse.' };
      }

      const newUser = {
        id: `user-${Date.now()}`,
        username: cleanUsername,
        displayName: displayName.trim() || cleanUsername,
        email: email.trim().toLowerCase(),
        avatarUrl: AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)].url,
        bio: 'New challenger on RetroVerse. Let the high-score chase begin!',
        joinedAt: new Date().toISOString(),
        favoriteGameIds: [],
        badges: ['first-quarter'],
        totalPlays: 0,
        title: 'Arcade Rookie',
      };

      upsertUser(newUser);
      setActiveUserId(newUser.id);
      persistDemoSession(newUser.id);
      setAuthModalOpen(false);
      return { ok: true };
    },
    [users, upsertUser]
  );

  const loginAsDemoUser = useCallback(
    (username) => {
      const target = users.find((u) => u.username === username);
      if (!target) return;
      setActiveUserId(target.id);
      persistDemoSession(target.id);
      setAuthModalOpen(false);
    },
    [users]
  );

  const logout = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setActiveUserId(null);
    persistDemoSession(null);
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      if (!currentUser) return { ok: false };
      await updateUserProfile(currentUser.id, updates);
      return { ok: true };
    },
    [currentUser, updateUserProfile]
  );

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        authModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        closeAuthModal,
        login,
        signup,
        loginAsDemoUser,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return ctx;
}
