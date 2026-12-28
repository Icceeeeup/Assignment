# RetroVerse — Retro Arcade & Indie Game Community Hub

RetroVerse is a dark-mode retro-modern arcade and indie game community platform built for a **5-developer university capstone team**. It works immediately out of the box using rich mock seed data and `localStorage` persistence, and switches seamlessly to **live Supabase Auth, PostgreSQL, Storage, and Realtime** once environment variables are added.

---

## Tech Stack

- **Framework:** Vite + React 19 (JavaScript only — no TypeScript)
- **Styling:** Tailwind CSS v4 + Lucide React icons
- **Routing:** `react-router-dom` v7
- **Backend / Realtime:** Supabase (`@supabase/supabase-js`) with automatic mock fallback
- **In-Browser Games:** 4 playable HTML5 Canvas retro mini-games + **EmulatorJS** ROM slot

---

## 5-Developer Team Ownership Map

The codebase is organized strictly by feature under `src/` so every teammate owns a separate folder and avoids merge conflicts:

| Developer | Feature Folder | Responsibilities |
| :--- | :--- | :--- |
| **Dev 1** | `src/features/auth/` | `AuthContext`, Login/Signup modal, Player Profile page (`/profile/:username`), Avatar & Bio editor, Achievement badges |
| **Dev 2** | `src/features/catalog/` | Discovery Feed (`/`), Featured banner, Search/Genre/Console filters, Game Detail modal, Favorites toggle |
| **Dev 3** | `src/features/arcade-player/` | Arcade Stage (`/play/:gameId`), built-in HTML5 Canvas games (Snake, Breakout, Space Shooter, Pong), EmulatorJS ROM loader, Web Audio synth, Fullscreen & Submit Score |
| **Dev 4** | `src/features/social/` | Community Hub (`/community`), Reviews & 1–5 star ratings, recursive nested comment threads, Screenshot post composer, Activity Feed & Ticker |
| **Dev 5** | `src/features/leaderboard/` | Global Hall of Fame (`/leaderboards`), Top 3 Podium, per-game live leaderboard, `RankBadge`, live Arcade Lounge chat drawer & sidebar |

Shared foundation directories:
- `src/components/` — Reusable UI primitives (`Navbar`, `Sidebar`, `Layout`, `GameCard`, `Modal`, `Badge`, `LoadingSpinner`)
- `src/lib/` — `supabaseClient.js`, `mockData.js`, `artwork.js` (inline SVG artwork), and `RetroDataContext.jsx`

---

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

By default, RetroVerse runs in **Demo Mode** (no Supabase keys needed). It starts signed in as `@pixelvortex` so you can immediately test:
- Playing built-in arcade cabinets (**Neon Serpent DX**, **Cyber Breakout 2099**, **Star Vanguard**, **Hyper Pong Turbo**)
- Submitting scores to the live leaderboard (triggers `#1 RECORD` banners & Arcade Lounge system announcements)
- Writing star-rated reviews and replying in nested comment threads
- Sharing posts with retro screenshots in `/community`
- Editing your avatar/bio on `/profile/pixelvortex`
- Switching accounts or creating a brand-new demo user from the Sign In / Sign Up modal

---

## Connecting Live Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard and run the complete schema below.
3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
4. Paste your **Project URL** and **Anon Public Key**:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   ```
5. Restart `npm run dev`. The navbar status badge will automatically turn green: **`Supabase Live`**.

---

## Supabase SQL Schema

Run this script in the **Supabase SQL Editor**:

```sql
-- ============================================================================
-- RetroVerse PostgreSQL Schema
-- Tables: profiles, games, scores, reviews, comments, posts, messages, favorites
-- ============================================================================

-- 1. PROFILES (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  email text,
  avatar_url text,
  bio text default '',
  title text default 'Arcade Challenger',
  badges text[] default array['first-quarter'],
  favorite_game_ids text[] default array[]::text[],
  total_plays integer default 0,
  created_at timestamptz default now()
);

-- Automatically create a profile row when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, username, display_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. GAMES
create table if not exists public.games (
  id text primary key,
  slug text unique not null,
  title text not null,
  subtitle text default '',
  genre text not null,
  console text not null,
  release_year integer default 1990,
  developer text default 'RetroVerse Indie',
  description text not null,
  controls jsonb default '[]'::jsonb,
  cover_image text,
  accent_color text default 'cyan',
  engine_type text default 'snake',
  fallback_engine text default 'snake',
  emulator_core text default 'arcade',
  featured boolean default false,
  plays integer default 0,
  avg_rating numeric(3,1) default 4.5,
  tags text[] default array[]::text[],
  created_at timestamptz default now()
);

-- 3. SCORES (Realtime Leaderboard)
create table if not exists public.scores (
  id uuid primary key default gen_random_uuid(),
  game_id text not null references public.games(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  username text not null,
  display_name text not null,
  avatar_url text,
  score integer not null check (score > 0),
  level integer default 1,
  verified boolean default true,
  created_at timestamptz default now()
);

create index if not exists idx_scores_game_score on public.scores(game_id, score desc);

-- 4. REVIEWS
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  game_id text not null references public.games(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  username text not null,
  display_name text not null,
  avatar_url text,
  rating integer not null check (rating between 1 and 5),
  title text not null,
  content text not null,
  likes integer default 0,
  created_at timestamptz default now()
);

-- 5. COMMENTS (Nested threads for reviews & community posts)
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('review', 'post')),
  target_id uuid not null,
  parent_id uuid references public.comments(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  username text not null,
  display_name text not null,
  avatar_url text,
  content text not null,
  created_at timestamptz default now()
);

-- 6. POSTS (Community Hub)
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  username text not null,
  display_name text not null,
  avatar_url text,
  category text default 'Showcase',
  game_id text references public.games(id) on delete set null,
  title text not null,
  content text not null,
  screenshot_url text,
  likes integer default 0,
  created_at timestamptz default now()
);

-- 7. MESSAGES (Realtime Arcade Lounge Chat)
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  channel text not null default 'arcade-lounge',
  user_id uuid references public.profiles(id) on delete set null,
  username text not null,
  display_name text not null,
  avatar_url text,
  content text not null,
  is_system boolean default false,
  created_at timestamptz default now()
);

-- 8. FAVORITES (Bookmark join table)
create table if not exists public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_id text not null references public.games(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, game_id)
);

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.scores enable row level security;
alter table public.reviews enable row level security;
alter table public.comments enable row level security;
alter table public.posts enable row level security;
alter table public.messages enable row level security;
alter table public.favorites enable row level security;

-- Public read access across catalog & community tables
create policy "Public read profiles" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Public read games" on public.games for select using (true);

create policy "Public read scores" on public.scores for select using (true);
create policy "Authenticated insert scores" on public.scores for insert with check (auth.uid() = user_id);

create policy "Public read reviews" on public.reviews for select using (true);
create policy "Authenticated insert reviews" on public.reviews for insert with check (auth.uid() = user_id);

create policy "Public read comments" on public.comments for select using (true);
create policy "Authenticated insert comments" on public.comments for insert with check (auth.uid() = user_id);

create policy "Public read posts" on public.posts for select using (true);
create policy "Authenticated insert posts" on public.posts for insert with check (auth.uid() = user_id);

create policy "Public read messages" on public.messages for select using (true);
create policy "Authenticated insert messages" on public.messages for insert with check (auth.uid() = user_id);

create policy "Users manage own favorites" on public.favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================================
-- Enable Supabase Realtime on Live Tables
-- ============================================================================
alter publication supabase_realtime add table public.scores;
alter publication supabase_realtime add table public.messages;
```

### Storage Buckets
Create two public buckets in **Supabase Storage**:
- `avatars` — used by `ProfileEditorModal.jsx` when uploading custom profile avatars.
- `screenshots` — optional bucket for community gameplay screenshot uploads.

---

## Using EmulatorJS ROM Slots

Open any cabinet on `/play/:gameId` and switch the mode pill to **EmulatorJS ROM** (enabled by default for *Chrono Drifter* and *Shadow Protocol Zero*). You can:
- Drag & drop a local homebrew or legally dumped ROM file (`.nes`, `.sfc`, `.gba`, `.bin`, `.zip`)
- Select the matching emulator core (`nes`, `snes`, `gba`, `segaMD`, `atari2600`, `arcade`)
- Or click **Play Built-in HTML5 Arcade Fallback** to play instantly without a ROM file.

> **Legal Note:** Never commit or distribute copyrighted ROM files in your team repository. Use only public-domain or homebrew ROMs.

---

## Production Build

```bash
npm run build
npm run preview
```
