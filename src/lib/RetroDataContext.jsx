import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase, isSupabaseConfigured } from './supabaseClient';
import {
  MOCK_GAMES,
  MOCK_USERS,
  MOCK_SCORES,
  MOCK_REVIEWS,
  MOCK_POSTS,
  MOCK_ACTIVITY,
  MOCK_MESSAGES,
} from './mockData';

/**
 * RetroDataContext
 * ----------------
 * Shared reactive data store bridging all 5 feature folders without creating
 * circular imports between features.
 *
 * - When Supabase env vars are configured: reads/writes live PostgreSQL tables
 *   and subscribes to Realtime `postgres_changes` on `scores` and `messages`.
 * - When running without keys (Demo Mode): seeds from `mockData.js` and
 *   persists all changes automatically to `localStorage`.
 */

const STORAGE_KEY = 'retroverse_state_v2';
const LOCAL_POSTS_KEY = 'retroverse_local_posts_v1';
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (val) => typeof val === 'string' && UUID_REGEX.test(val);

function loadLocalPosts() {
  try {
    const raw = localStorage.getItem(LOCAL_POSTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalPosts(posts) {
  try {
    localStorage.setItem(LOCAL_POSTS_KEY, JSON.stringify(posts));
  } catch {
    // Ignore quota errors (e.g., large base64 screenshots)
  }
}

function mergePostsById(primary = [], secondary = []) {
  const seen = new Set();
  const merged = [];
  for (const post of [...primary, ...secondary]) {
    if (!post || seen.has(post.id)) continue;
    seen.add(post.id);
    merged.push(post);
  }
  return merged;
}

/** Converts flat DB comment rows into nested reply trees grouped by `${target_type}:${target_id}`. */
function buildCommentTree(rows = []) {
  const groups = {};
  if (!Array.isArray(rows) || rows.length === 0) return groups;

  const byId = new Map();
  const mapped = rows.map((row) => {
    const node = {
      id: row.id,
      parentId: row.parent_id || null,
      targetType: row.target_type,
      targetId: row.target_id,
      userId: row.user_id,
      username: row.username || 'player',
      displayName: row.display_name || row.username || 'Player',
      avatarUrl: row.avatar_url || MOCK_USERS[0].avatarUrl,
      content: row.content || '',
      createdAt: row.created_at || new Date().toISOString(),
      replies: [],
    };
    byId.set(node.id, node);
    return node;
  });

  mapped.forEach((node) => {
    if (node.parentId && byId.has(node.parentId)) {
      byId.get(node.parentId).replies.push(node);
    } else {
      const key = `${node.targetType}:${node.targetId}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(node);
    }
  });

  return groups;
}

function mapPostRow(p, commentsByTarget = {}) {
  return {
    id: p.id,
    userId: p.user_id,
    username: p.username || 'player',
    displayName: p.display_name || p.username || 'Player',
    avatarUrl: p.avatar_url || MOCK_USERS[0].avatarUrl,
    category: p.category || 'Showcase',
    gameId: p.game_id || null,
    title: p.title || 'Arcade Post',
    content: p.content || '',
    screenshotUrl: p.screenshot_url || null,
    likes: Number(p.likes || 0),
    likedBy: [],
    createdAt: p.created_at || new Date().toISOString(),
    comments: commentsByTarget[`post:${p.id}`] || [],
  };
}

const RetroDataContext = createContext(null);

const makeId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

function getInitialMockState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.games) && parsed.games.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors and fall back to fresh seed data
  }

  return {
    games: MOCK_GAMES,
    users: MOCK_USERS,
    scores: MOCK_SCORES,
    reviews: MOCK_REVIEWS,
    posts: isSupabaseConfigured ? mergePostsById(loadLocalPosts(), MOCK_POSTS) : MOCK_POSTS,
    activities: MOCK_ACTIVITY,
    messages: MOCK_MESSAGES,
  };
}

/** Recursively inserts a reply into a nested comment tree. */
function insertNestedReply(comments, parentCommentId, newReply) {
  return comments.map((comment) => {
    if (comment.id === parentCommentId) {
      return {
        ...comment,
        replies: [...(comment.replies || []), newReply],
      };
    }
    if (comment.replies && comment.replies.length > 0) {
      return {
        ...comment,
        replies: insertNestedReply(comment.replies, parentCommentId, newReply),
      };
    }
    return comment;
  });
}

/** Recalculates a game's average rating from the reviews array. */
function computeAvgRating(gameId, reviews, fallback) {
  const gameReviews = reviews.filter((r) => r.gameId === gameId);
  if (gameReviews.length === 0) return fallback;
  const total = gameReviews.reduce((sum, r) => sum + r.rating, 0);
  return Number((total / gameReviews.length).toFixed(1));
}

/** Matches a Supabase game row to its closest built-in MOCK_GAMES cabinet definition. */
function findMatchingMockGame(g) {
  const byId = MOCK_GAMES.find((m) => m.id === g.id || m.slug === g.slug || m.id === g.slug);
  if (byId) return byId;

  const title = (g.title || '').toLowerCase();
  const byTitle = MOCK_GAMES.find((m) => m.title.toLowerCase() === title);
  if (byTitle) return byTitle;

  const haystack = `${title} ${g.genre || ''} ${g.description || ''}`.toLowerCase();
  if (/metroid/.test(haystack)) {
    return MOCK_GAMES.find((m) => m.id === 'metroid-fusion');
  }
  if (/metal\s*slug/.test(haystack)) {
    return MOCK_GAMES.find((m) => m.id === 'metal-slug-advance');
  }
  if (/bloxorz/.test(haystack)) {
    return MOCK_GAMES.find((m) => m.id === 'bloxorz');
  }
  if (/recoil/.test(haystack)) {
    return MOCK_GAMES.find((m) => m.id === 'let-it-recoil');
  }
  if (/marvel|capcom|mvsc/.test(haystack)) {
    return MOCK_GAMES.find((m) => m.id === 'marvel-vs-capcom');
  }
  if (/breakout|brick|arkanoid/.test(haystack)) {
    return MOCK_GAMES.find((m) => m.id === 'cyber-breakout');
  }
  if (/pong|tennis|rally/.test(haystack)) {
    return MOCK_GAMES.find((m) => m.id === 'hyper-pong');
  }
  if (/star|defender|vanguard|invader|shooter|shmup|space/.test(haystack)) {
    return MOCK_GAMES.find((m) => m.id === 'star-vanguard');
  }
  if (/snake|serpent/.test(haystack)) {
    return MOCK_GAMES.find((m) => m.id === 'neon-serpent');
  }
  return null;
}

/** Counts active players per gameId from a Supabase Realtime Presence state snapshot. */
function countActivePlayersFromPresence(presenceState) {
  const counts = {};
  Object.values(presenceState || {}).forEach((metas) => {
    if (!Array.isArray(metas)) return;
    metas.forEach((meta) => {
      if (meta?.gameId) {
        counts[meta.gameId] = (counts[meta.gameId] || 0) + 1;
      }
    });
  });
  return counts;
}

export function RetroDataProvider({ children }) {
  const [state, setState] = useState(getInitialMockState);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [activePlayersByGame, setActivePlayersByGame] = useState({});
  const gamesRef = useRef(state.games);
  gamesRef.current = state.games;
  const presenceKeyRef = useRef(`tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  const presenceChannelRef = useRef(null);
  const presenceSubscribedRef = useRef(false);
  const currentActiveGameRef = useRef(null);

  // Persist demo state changes to localStorage
  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors (e.g., very large uploaded images)
    }
  }, [state]);

  // Track live currently-playing users via Supabase Realtime Presence
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const presenceChannel = supabase.channel('retroverse-presence', {
      config: { presence: { key: presenceKeyRef.current } },
    });
    presenceChannelRef.current = presenceChannel;
    presenceSubscribedRef.current = false;

    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        setActivePlayersByGame(countActivePlayersFromPresence(presenceChannel.presenceState()));
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          presenceSubscribedRef.current = true;
          if (currentActiveGameRef.current) {
            Promise.resolve(
              presenceChannel.track({ gameId: currentActiveGameRef.current })
            ).catch(() => {});
          }
        } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          presenceSubscribedRef.current = false;
        }
      });

    return () => {
      presenceSubscribedRef.current = false;
      Promise.resolve(presenceChannel.untrack()).catch(() => {});
      supabase.removeChannel(presenceChannel);
      if (presenceChannelRef.current === presenceChannel) {
        presenceChannelRef.current = null;
      }
    };
  }, []);

  /** Declare which game this tab is currently playing (or null when leaving). */
  const setActiveGame = useCallback((gameId) => {
    const nextGameId = gameId || null;
    const prevGameId = currentActiveGameRef.current;
    currentActiveGameRef.current = nextGameId;

    if (!isSupabaseConfigured || !supabase) {
      setActivePlayersByGame(nextGameId ? { [nextGameId]: 1 } : {});
      return;
    }

    if (prevGameId !== nextGameId) {
      setActivePlayersByGame((prev) => {
        const next = { ...prev };
        if (prevGameId) {
          const decremented = Math.max(0, Number(next[prevGameId] || 0) - 1);
          if (decremented > 0) next[prevGameId] = decremented;
          else delete next[prevGameId];
        }
        if (nextGameId) {
          next[nextGameId] = Number(next[nextGameId] || 0) + 1;
        }
        return next;
      });
    }

    const channel = presenceChannelRef.current;
    if (channel && presenceSubscribedRef.current) {
      if (nextGameId) {
        Promise.resolve(channel.track({ gameId: nextGameId })).catch(() => {});
      } else {
        Promise.resolve(channel.untrack()).catch(() => {});
      }
    }
  }, []);

  // Hydrate from Supabase & subscribe to Realtime channels when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let isMounted = true;

    async function loadLiveDatabase() {
      try {
        const [gamesRes, scoresRes, profilesRes, messagesRes, reviewsRes, postsRes, commentsRes] =
          await Promise.all([
            supabase.from('games').select('*').order('plays', { ascending: false }),
            supabase.from('scores').select('*').order('score', { ascending: false }).limit(100),
            supabase.from('profiles').select('*'),
            supabase.from('messages').select('*').order('created_at', { ascending: true }).limit(100),
            supabase.from('reviews').select('*').order('created_at', { ascending: false }),
            supabase.from('posts').select('*').order('created_at', { ascending: false }),
            supabase.from('comments').select('*').order('created_at', { ascending: true }),
          ]);

        if (!isMounted) return;

        const commentsByTarget =
          !commentsRes.error && Array.isArray(commentsRes.data)
            ? buildCommentTree(commentsRes.data)
            : {};
        const localPosts = loadLocalPosts();

        setState((prev) => ({
          ...prev,
          games: gamesRes.data?.length
            ? (() => {
                const mapped = gamesRes.data.map((g) => {
                  const mock = findMatchingMockGame(g);
                  const rawEngineType = g.game_type || g.engine_type;
                  // If Supabase rows received the migration default 'snake', preserve each cabinet's real engine
                  const hasDefaultSnakeBug =
                    rawEngineType === 'snake' && mock && mock.engineType !== 'snake';
                  const hasDefaultFallbackBug =
                    g.fallback_engine === 'snake' && mock && mock.fallbackEngine !== 'snake';
                  const resolvedConsole =
                    g.platform || g.console || mock?.platform || mock?.console || 'ARCADE';
                  const resolvedEngineType =
                    !rawEngineType || hasDefaultSnakeBug
                      ? mock?.engineType || 'snake'
                      : rawEngineType;
                  const STALE_ROM_URLS = new Set([
                    '/roms/metroid-fusion.gba',
                    '/roms/metal-slug-advance.gba',
                  ]);
                  const hasStaleRomUrl =
                    Boolean(mock?.rom_url) &&
                    (!g.rom_url || STALE_ROM_URLS.has(g.rom_url.trim()));
                  const resolvedRomUrl = hasStaleRomUrl
                    ? mock.rom_url
                    : g.rom_url || mock?.rom_url || '';
                  const hasStaleEmbedUrl =
                    Boolean(mock?.rom_url) &&
                    Boolean(g.embed_url) &&
                    STALE_ROM_URLS.has(g.embed_url.trim());
                  const resolvedEmbedUrl = hasStaleEmbedUrl
                    ? mock.rom_url
                    : g.embed_url || mock?.embed_url || '';
                  const resolvedCore =
                    g.core ||
                    g.emulator_core ||
                    mock?.core ||
                    mock?.emulatorCore ||
                    (resolvedRomUrl ? '' : 'arcade');

                  return {
                    id: g.id,
                    slug: g.slug || g.id,
                    title: g.title || mock?.title || g.id || 'Untitled Game',
                    subtitle: g.subtitle || mock?.subtitle || '',
                    genre: g.genre || mock?.genre || 'Arcade',
                    console: resolvedConsole,
                    platform: resolvedConsole,
                    releaseYear: g.release_year || mock?.releaseYear || 1990,
                    developer: g.developer || mock?.developer || 'RetroVerse Indie',
                    description: g.description || mock?.description || '',
                    controls:
                      Array.isArray(g.controls) && g.controls.length
                        ? g.controls
                        : mock?.controls || [],
                    coverImage: g.cover_image || mock?.coverImage || MOCK_GAMES[0].coverImage,
                    accentColor: g.accent_color || mock?.accentColor || 'cyan',
                    engineType: resolvedEngineType,
                    game_type: resolvedEngineType,
                    fallbackEngine:
                      !g.fallback_engine || hasDefaultFallbackBug
                        ? mock?.fallbackEngine || 'snake'
                        : g.fallback_engine,
                    emulatorCore: resolvedCore,
                    core: resolvedCore,
                    rom_url: resolvedRomUrl,
                    embed_url: resolvedEmbedUrl,
                    featured: g.featured ?? mock?.featured ?? false,
                    plays: Number(g.plays ?? mock?.plays ?? 0),
                    avgRating: Number(g.avg_rating ?? mock?.avgRating ?? 4.5),
                    tags: Array.isArray(g.tags) && g.tags.length ? g.tags : mock?.tags || [],
                  };
                });

                // Always include pre-loaded ROM cabinets from public/roms if not yet in Supabase
                const preloadedCabinets = MOCK_GAMES.filter(
                  (m) => m.rom_url && !mapped.some((g) => g.id === m.id || g.slug === m.slug)
                );
                return [...mapped, ...preloadedCabinets];
              })()
            : prev.games,
          users: profilesRes.data?.length
            ? profilesRes.data.map((u) => ({
                id: u.id,
                username: u.username || u.email?.split('@')[0] || 'player',
                displayName: u.display_name || u.username || 'Player',
                email: u.email || '',
                avatarUrl: u.avatar_url || MOCK_USERS[0].avatarUrl,
                bio: u.bio || '',
                joinedAt: u.created_at || new Date().toISOString(),
                favoriteGameIds: Array.isArray(u.favorite_game_ids) ? u.favorite_game_ids : [],
                badges: Array.isArray(u.badges) ? u.badges : ['first-quarter'],
                totalPlays: Number(u.total_plays || 0),
                title: u.title || 'Arcade Challenger',
              }))
            : prev.users,
          scores: scoresRes.data?.length
            ? scoresRes.data.map((s) => ({
                id: s.id,
                gameId: s.game_id,
                userId: s.user_id,
                username: s.username || 'player',
                displayName: s.display_name || s.username || 'Player',
                avatarUrl: s.avatar_url || MOCK_USERS[0].avatarUrl,
                score: Number(s.score || 0),
                level: Number(s.level || 1),
                verified: Boolean(s.verified),
                createdAt: s.created_at || new Date().toISOString(),
              }))
            : prev.scores,
          messages: messagesRes.data?.length
            ? messagesRes.data.map((m) => ({
                id: m.id,
                channel: m.channel || 'arcade-lounge',
                userId: m.user_id,
                username: m.username || 'player',
                displayName: m.display_name || m.username || 'Player',
                avatarUrl: m.avatar_url || MOCK_USERS[0].avatarUrl,
                content: m.content || '',
                isSystem: Boolean(m.is_system),
                createdAt: m.created_at || new Date().toISOString(),
              }))
            : prev.messages,
          reviews: reviewsRes.data?.length
            ? reviewsRes.data.map((r) => ({
                id: r.id,
                gameId: r.game_id,
                userId: r.user_id,
                username: r.username || 'player',
                displayName: r.display_name || r.username || 'Player',
                avatarUrl: r.avatar_url || MOCK_USERS[0].avatarUrl,
                rating: Number(r.rating || 5),
                title: r.title || 'Arcade Review',
                content: r.content || '',
                likes: Number(r.likes || 0),
                likedBy: [],
                createdAt: r.created_at || new Date().toISOString(),
                comments: commentsByTarget[`review:${r.id}`] || [],
              }))
            : prev.reviews,
          posts:
            !postsRes.error && Array.isArray(postsRes.data) && postsRes.data.length > 0
              ? mergePostsById(
                  postsRes.data.map((p) => mapPostRow(p, commentsByTarget)),
                  localPosts
                )
              : mergePostsById(localPosts, prev.posts),
        }));
      } catch (err) {
        console.warn('[RetroVerse] Falling back to seed data:', err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadLiveDatabase();

    // Realtime subscription for live leaderboards & chat
    const realtimeChannel = supabase
      .channel('retroverse-live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'scores' },
        (payload) => {
          const s = payload.new;
          const mapped = {
            id: s.id,
            gameId: s.game_id,
            userId: s.user_id,
            username: s.username || 'player',
            displayName: s.display_name || s.username || 'Player',
            avatarUrl: s.avatar_url || MOCK_USERS[0].avatarUrl,
            score: s.score,
            level: s.level || 1,
            verified: Boolean(s.verified),
            createdAt: s.created_at,
          };
          setState((prev) => {
            if (prev.scores.some((item) => item.id === mapped.id)) return prev;
            return { ...prev, scores: [mapped, ...prev.scores] };
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const m = payload.new;
          const mapped = {
            id: m.id,
            channel: m.channel || 'arcade-lounge',
            userId: m.user_id,
            username: m.username || 'player',
            displayName: m.display_name || m.username || 'Player',
            avatarUrl: m.avatar_url || MOCK_USERS[0].avatarUrl,
            content: m.content,
            isSystem: Boolean(m.is_system),
            createdAt: m.created_at,
          };
          setState((prev) => {
            if (prev.messages.some((item) => item.id === mapped.id)) return prev;
            return { ...prev, messages: [...prev.messages, mapped] };
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'posts' },
        (payload) => {
          const mapped = mapPostRow(payload.new);
          setState((prev) => {
            if (prev.posts.some((item) => item.id === mapped.id)) return prev;
            return { ...prev, posts: [mapped, ...prev.posts] };
          });
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(realtimeChannel);
    };
  }, []);

  /** Ensure a newly registered user exists in the users list. */
  const upsertUser = useCallback((user) => {
    setState((prev) => {
      const exists = prev.users.some((u) => u.id === user.id || u.username === user.username);
      if (exists) {
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === user.id || u.username === user.username ? { ...u, ...user } : u
          ),
        };
      }
      return { ...prev, users: [...prev.users, user] };
    });
  }, []);

  /** Update avatar, bio, or displayName across user record & existing references. */
  const updateUserProfile = useCallback(async (userId, updates) => {
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('profiles')
        .update({
          display_name: updates.displayName,
          bio: updates.bio,
          avatar_url: updates.avatarUrl,
        })
        .eq('id', userId);
    }

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, ...updates } : u)),
      scores: prev.scores.map((s) =>
        s.userId === userId
          ? {
              ...s,
              displayName: updates.displayName ?? s.displayName,
              avatarUrl: updates.avatarUrl ?? s.avatarUrl,
            }
          : s
      ),
      reviews: prev.reviews.map((r) =>
        r.userId === userId
          ? {
              ...r,
              displayName: updates.displayName ?? r.displayName,
              avatarUrl: updates.avatarUrl ?? r.avatarUrl,
            }
          : r
      ),
      posts: prev.posts.map((p) =>
        p.userId === userId
          ? {
              ...p,
              displayName: updates.displayName ?? p.displayName,
              avatarUrl: updates.avatarUrl ?? p.avatarUrl,
            }
          : p
      ),
    }));
  }, []);

  /** Toggle favorite/bookmark status on a game for a given user. */
  const toggleFavorite = useCallback((gameId, userId) => {
    if (!userId) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== userId) return u;
        const favs = u.favoriteGameIds || [];
        const has = favs.includes(gameId);
        return {
          ...u,
          favoriteGameIds: has ? favs.filter((id) => id !== gameId) : [...favs, gameId],
        };
      }),
    }));
  }, []);

  /** Increment play count for a game and best-effort persist to Supabase (side-effect outside StrictMode updater). */
  const incrementGamePlays = useCallback((gameId) => {
    const target = gamesRef.current.find((g) => g.id === gameId);
    if (!target) return;

    const nextPlays = Number(target.plays || 0) + 1;

    setState((prev) => ({
      ...prev,
      games: prev.games.map((g) => (g.id === gameId ? { ...g, plays: nextPlays } : g)),
    }));

    if (isSupabaseConfigured && supabase) {
      Promise.resolve(supabase.from('games').update({ plays: nextPlays }).eq('id', gameId)).catch(
        () => {
          // Ignore RLS or network errors when persisting play counter
        }
      );
    }
  }, []);

  /** Submit a new score, detect #1 records, log activity & award badges. */
  const submitScore = useCallback(async ({ gameId, score, level = 1, user }) => {
    if (!user || !gameId || !Number.isFinite(score) || score <= 0) {
      return { ok: false, error: 'Invalid score submission.' };
    }

    const numericScore = Math.floor(score);
    const entry = {
      id: makeId('sc'),
      gameId,
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      score: numericScore,
      level: Math.max(1, Math.floor(level)),
      verified: true,
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('scores').insert({
        game_id: entry.gameId,
        user_id: entry.userId,
        username: entry.username,
        display_name: entry.displayName,
        avatar_url: entry.avatarUrl,
        score: entry.score,
        level: entry.level,
        verified: true,
      });
      if (error) return { ok: false, error: error.message };
    }

    let isNewRecord = false;

    setState((prev) => {
      const game = prev.games.find((g) => g.id === gameId);
      const currentTop = prev.scores
        .filter((s) => s.gameId === gameId)
        .reduce((max, s) => Math.max(max, s.score), 0);

      isNewRecord = numericScore > currentTop;

      const activity = {
        id: makeId('act'),
        type: isNewRecord ? 'high_score' : 'score',
        username: user.username,
        displayName: user.displayName,
        gameId,
        gameTitle: game?.title || gameId,
        value: numericScore.toLocaleString(),
        message: isNewRecord
          ? `set a NEW #1 RECORD on ${game?.title || gameId}`
          : `logged ${numericScore.toLocaleString()} pts in ${game?.title || gameId}`,
        createdAt: entry.createdAt,
      };

      const systemMessages = isNewRecord
        ? [
            {
              id: makeId('msg'),
              channel: 'arcade-lounge',
              userId: 'system',
              username: 'RetroBot',
              displayName: 'RetroBot',
              avatarUrl: MOCK_USERS[2].avatarUrl,
              content: `NEW #1 RECORD: @${user.username} scored ${numericScore.toLocaleString()} in ${game?.title || gameId}!`,
              isSystem: true,
              createdAt: entry.createdAt,
            },
          ]
        : [];

      const totalUserScore =
        prev.scores
          .filter((s) => s.userId === user.id)
          .reduce((sum, s) => sum + s.score, 0) + numericScore;

      const users = prev.users.map((u) => {
        if (u.id !== user.id) return u;
        const badgeSet = new Set(u.badges || []);
        badgeSet.add('first-quarter');
        if (isNewRecord) badgeSet.add('high-score-hunter');
        if (totalUserScore >= 25000) badgeSet.add('arcade-legend');
        const nextTotalPlays = Number(u.totalPlays || 0) + 1;

        if (isSupabaseConfigured && supabase) {
          Promise.resolve(
            supabase.from('profiles').update({ total_plays: nextTotalPlays }).eq('id', user.id)
          ).catch(() => {
            // Ignore RLS or network errors when persisting profile play count
          });
        }

        return {
          ...u,
          badges: Array.from(badgeSet),
          totalPlays: nextTotalPlays,
        };
      });

      return {
        ...prev,
        scores: [entry, ...prev.scores],
        activities: [activity, ...prev.activities].slice(0, 40),
        messages: [...prev.messages, ...systemMessages],
        users,
      };
    });

    return { ok: true, isNewRecord, entry };
  }, []);

  /** Add a new game review and recalculate the game's average rating. */
  const addReview = useCallback(async ({ gameId, rating, title, content, user }) => {
    if (!user || !gameId || !content.trim()) return { ok: false };

    const review = {
      id: makeId('rev'),
      gameId,
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      title: title.trim() || 'Arcade Thoughts',
      content: content.trim(),
      likes: 0,
      likedBy: [],
      createdAt: new Date().toISOString(),
      comments: [],
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('reviews').insert({
        game_id: review.gameId,
        user_id: review.userId,
        username: review.username,
        display_name: review.displayName,
        avatar_url: review.avatarUrl,
        rating: review.rating,
        title: review.title,
        content: review.content,
      });
    }

    setState((prev) => {
      const nextReviews = [review, ...prev.reviews];
      const game = prev.games.find((g) => g.id === gameId);
      const nextGames = prev.games.map((g) =>
        g.id === gameId
          ? { ...g, avgRating: computeAvgRating(gameId, nextReviews, g.avgRating) }
          : g
      );
      const activity = {
        id: makeId('act'),
        type: 'review',
        username: user.username,
        displayName: user.displayName,
        gameId,
        gameTitle: game?.title || gameId,
        value: `${review.rating}★`,
        message: `reviewed ${game?.title || gameId}`,
        createdAt: review.createdAt,
      };
      const users = prev.users.map((u) => {
        if (u.id !== user.id) return u;
        const badgeSet = new Set(u.badges || []);
        badgeSet.add('critics-eye');
        return { ...u, badges: Array.from(badgeSet) };
      });
      return {
        ...prev,
        reviews: nextReviews,
        games: nextGames,
        activities: [activity, ...prev.activities].slice(0, 40),
        users,
      };
    });

    return { ok: true, review };
  }, []);

  /** Toggle like on a review. */
  const toggleReviewLike = useCallback((reviewId, userId) => {
    if (!userId) return;
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => {
        if (r.id !== reviewId) return r;
        const likedBy = r.likedBy || [];
        const hasLiked = likedBy.includes(userId);
        const nextLikes = Math.max(0, r.likes + (hasLiked ? -1 : 1));
        if (isSupabaseConfigured && supabase && isUuid(reviewId)) {
          Promise.resolve(
            supabase.from('reviews').update({ likes: nextLikes }).eq('id', reviewId)
          ).catch(() => {});
        }
        return {
          ...r,
          likes: nextLikes,
          likedBy: hasLiked ? likedBy.filter((id) => id !== userId) : [...likedBy, userId],
        };
      }),
    }));
  }, []);

  /** Add a top-level comment or nested reply on a review. */
  const addReviewComment = useCallback(async ({ reviewId, parentCommentId = null, content, user }) => {
    if (!user || !content.trim()) return;
    const trimmedContent = content.trim();
    let newComment = {
      id: makeId('cmt'),
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      content: trimmedContent,
      createdAt: new Date().toISOString(),
      replies: [],
    };

    if (isSupabaseConfigured && supabase && isUuid(reviewId)) {
      const { data, error } = await supabase
        .from('comments')
        .insert({
          target_type: 'review',
          target_id: reviewId,
          parent_id: isUuid(parentCommentId) ? parentCommentId : null,
          user_id: user.id,
          username: user.username,
          display_name: user.displayName,
          avatar_url: user.avatarUrl,
          content: trimmedContent,
        })
        .select()
        .single();
      if (!error && data) {
        newComment = {
          ...newComment,
          id: data.id,
          createdAt: data.created_at || newComment.createdAt,
        };
      } else if (error) {
        console.warn('[RetroVerse] Review comment kept locally:', error.message);
      }
    }

    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => {
        if (r.id !== reviewId) return r;
        if (!parentCommentId) {
          if ((r.comments || []).some((c) => c.id === newComment.id)) return r;
          return { ...r, comments: [...(r.comments || []), newComment] };
        }
        return { ...r, comments: insertNestedReply(r.comments || [], parentCommentId, newComment) };
      }),
    }));
  }, []);

  /** Publish a new Community Hub post with optional screenshot. */
  const addCommunityPost = useCallback(
    async ({ title, content, category, gameId, screenshotUrl, user }) => {
      if (!user || !title.trim() || !content.trim()) return { ok: false };

      const validGameId =
        gameId && gamesRef.current.some((g) => g.id === gameId) ? gameId : null;

      let post = {
        id: makeId('post'),
        userId: user.id,
        username: user.username,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        category: category || 'Showcase',
        gameId: validGameId,
        title: title.trim(),
        content: content.trim(),
        screenshotUrl: screenshotUrl || null,
        likes: 0,
        likedBy: [],
        createdAt: new Date().toISOString(),
        comments: [],
      };

      let persistedToDb = false;
      let dbError = null;

      if (isSupabaseConfigured && supabase) {
        try {
          const { data, error } = await supabase
            .from('posts')
            .insert({
              user_id: post.userId,
              username: post.username,
              display_name: post.displayName,
              avatar_url: post.avatarUrl,
              category: post.category,
              game_id: post.gameId,
              title: post.title,
              content: post.content,
              screenshot_url: post.screenshotUrl,
              likes: 0,
            })
            .select()
            .single();

          if (!error && data) {
            post = mapPostRow(data);
            persistedToDb = true;
          } else {
            dbError = error?.message || 'Unknown error';
            console.warn(
              '[RetroVerse] Could not save post to Supabase, caching locally:',
              dbError
            );
            saveLocalPosts(mergePostsById([post], loadLocalPosts()));
          }
        } catch (err) {
          dbError = err?.message || 'Network error';
          console.warn(
            '[RetroVerse] Could not save post to Supabase, caching locally:',
            dbError
          );
          saveLocalPosts(mergePostsById([post], loadLocalPosts()));
        }
      }

      setState((prev) => {
        const users = prev.users.map((u) => {
          if (u.id !== user.id) return u;
          const badgeSet = new Set(u.badges || []);
          badgeSet.add('community-pillar');
          return { ...u, badges: Array.from(badgeSet) };
        });
        const nextPosts = prev.posts.some((p) => p.id === post.id)
          ? prev.posts
          : [post, ...prev.posts];
        return {
          ...prev,
          posts: nextPosts,
          users,
        };
      });

      return persistedToDb
        ? { ok: true, post, persistedToDb: true }
        : { ok: true, post, persistedToDb: false, ...(dbError ? { error: dbError } : {}) };
    },
    []
  );

  /** Toggle like on a community post. */
  const togglePostLike = useCallback((postId, userId) => {
    if (!userId) return;
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        const likedBy = p.likedBy || [];
        const hasLiked = likedBy.includes(userId);
        const nextLikes = Math.max(0, p.likes + (hasLiked ? -1 : 1));
        if (isSupabaseConfigured && supabase && isUuid(postId)) {
          Promise.resolve(
            supabase.from('posts').update({ likes: nextLikes }).eq('id', postId)
          ).catch(() => {});
        }
        return {
          ...p,
          likes: nextLikes,
          likedBy: hasLiked ? likedBy.filter((id) => id !== userId) : [...likedBy, userId],
        };
      }),
    }));
  }, []);

  /** Add a top-level comment or nested reply on a community post. */
  const addPostComment = useCallback(async ({ postId, parentCommentId = null, content, user }) => {
    if (!user || !content.trim()) return;
    const trimmedContent = content.trim();
    let newComment = {
      id: makeId('pcmt'),
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      content: trimmedContent,
      createdAt: new Date().toISOString(),
      replies: [],
    };

    if (isSupabaseConfigured && supabase && isUuid(postId)) {
      const { data, error } = await supabase
        .from('comments')
        .insert({
          target_type: 'post',
          target_id: postId,
          parent_id: isUuid(parentCommentId) ? parentCommentId : null,
          user_id: user.id,
          username: user.username,
          display_name: user.displayName,
          avatar_url: user.avatarUrl,
          content: trimmedContent,
        })
        .select()
        .single();
      if (!error && data) {
        newComment = {
          ...newComment,
          id: data.id,
          createdAt: data.created_at || newComment.createdAt,
        };
      } else if (error) {
        console.warn('[RetroVerse] Post comment kept locally:', error.message);
      }
    }

    const localPosts = loadLocalPosts();
    if (localPosts.some((p) => p.id === postId)) {
      saveLocalPosts(
        localPosts.map((p) => {
          if (p.id !== postId) return p;
          if (!parentCommentId) {
            if ((p.comments || []).some((c) => c.id === newComment.id)) return p;
            return { ...p, comments: [...(p.comments || []), newComment] };
          }
          return {
            ...p,
            comments: insertNestedReply(p.comments || [], parentCommentId, newComment),
          };
        })
      );
    }

    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        if (!parentCommentId) {
          if ((p.comments || []).some((c) => c.id === newComment.id)) return p;
          return { ...p, comments: [...(p.comments || []), newComment] };
        }
        return { ...p, comments: insertNestedReply(p.comments || [], parentCommentId, newComment) };
      }),
    }));
  }, []);

  /** Send a message to the live Arcade Lounge chat. */
  const sendChatMessage = useCallback(async ({ content, channel = 'arcade-lounge', user }) => {
    if (!user || !content.trim()) return { ok: false };

    const msg = {
      id: makeId('msg'),
      channel,
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      content: content.trim(),
      isSystem: false,
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          channel: msg.channel,
          user_id: msg.userId,
          username: msg.username,
          display_name: msg.displayName,
          avatar_url: msg.avatarUrl,
          content: msg.content,
          is_system: false,
        })
        .select()
        .single();

      if (error) return { ok: false, error: error.message };

      // Deduplicate by the real DB id so the Realtime INSERT listener won't append a duplicate
      if (data) {
        const insertedMsg = {
          id: data.id,
          channel: data.channel || channel,
          userId: data.user_id,
          username: data.username || user.username,
          displayName: data.display_name || user.displayName,
          avatarUrl: data.avatar_url || user.avatarUrl,
          content: data.content,
          isSystem: Boolean(data.is_system),
          createdAt: data.created_at,
        };
        setState((prev) => {
          if (prev.messages.some((m) => m.id === insertedMsg.id)) return prev;
          return { ...prev, messages: [...prev.messages, insertedMsg] };
        });
        return { ok: true, msg: insertedMsg };
      }

      return { ok: true, msg };
    }

    setState((prev) => {
      if (prev.messages.some((m) => m.id === msg.id)) return prev;
      return { ...prev, messages: [...prev.messages, msg] };
    });

    return { ok: true, msg };
  }, []);

  const getUserByUsername = useCallback(
    (username) => state.users.find((u) => u.username.toLowerCase() === String(username).toLowerCase()) || null,
    [state.users]
  );

  const resetDemoData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setState({
      games: MOCK_GAMES,
      users: MOCK_USERS,
      scores: MOCK_SCORES,
      reviews: MOCK_REVIEWS,
      posts: MOCK_POSTS,
      activities: MOCK_ACTIVITY,
      messages: MOCK_MESSAGES,
    });
  }, []);

  return (
    <RetroDataContext.Provider
      value={{
        ...state,
        loading,
        isLiveDb: isSupabaseConfigured,
        activePlayersByGame,
        setActiveGame,
        upsertUser,
        updateUserProfile,
        toggleFavorite,
        incrementGamePlays,
        submitScore,
        addReview,
        toggleReviewLike,
        addReviewComment,
        addCommunityPost,
        togglePostLike,
        addPostComment,
        sendChatMessage,
        getUserByUsername,
        resetDemoData,
      }}
    >
      {children}
    </RetroDataContext.Provider>
  );
}

export function useRetroData() {
  const ctx = useContext(RetroDataContext);
  if (!ctx) {
    throw new Error('useRetroData must be used inside <RetroDataProvider>.');
  }
  return ctx;
}
