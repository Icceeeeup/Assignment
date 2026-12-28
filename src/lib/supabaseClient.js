import { createClient } from '@supabase/supabase-js';

/**
 * Supabase Client Configuration
 * -----------------------------
 * Read project credentials from Vite environment variables (.env).
 * See `.env.example` and `README.md` for full SQL schema & RLS setup.
 *
 * When credentials are missing, `isSupabaseConfigured` is false and
 * RetroVerse automatically falls back to mock seed data + localStorage.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const hasRealCredentials =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your-project-ref') &&
  !supabaseAnonKey.includes('your-anon-public-key');

export const isSupabaseConfigured = hasRealCredentials;

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;
