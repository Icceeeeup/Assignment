import { createContext, useContext, useState, useEffect, useCallback } from 'react';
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

const STORAGE_KEY = 'retroverse_state_v1';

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
    posts: MOCK_POSTS,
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

export function RetroDataProvider({ children }) {
  const [state, setState] = useState(getInitialMockState);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  // Persist demo state changes to localStorage
  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors (e.g., very large uploaded images)
    }
  }, [state]);

  // Hydrate from Supabase & subscribe to Realtime channels when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let isMounted = true;

    async function loadLiveDatabase() {
      try {
        const [gamesRes, scoresRes, profilesRes, messagesRes, reviewsRes] = await Promise.all([
          supabase.from('games').select('*').order('plays', { ascending: false }),
          supabase.from('scores').select('*').order('score', { ascending: false }).limit(100),
          supabase.from('profiles').select('*'),
          supabase.from('messages').select('*').order('created_at', { ascending: true }).limit(100),
          supabase.from('reviews').select('*').order('created_at', { ascending: false }),
        ]);

        if (!isMounted) return;

        setState((prev) => ({
          ...prev,
          games: gamesRes.data?.length
            ? gamesRes.data.map((g) => ({
                id: g.id,
                slug: g.slug || g.id,
                title: g.title,
                subtitle: g.subtitle || '',
                genre: g.genre,
                console: g.console,
                releaseYear: g.release_year,
                developer: g.developer,
                description: g.description,
                controls: g.controls || [],
                coverImage: g.cover_image,
                accentColor: g.accent_color || 'cyan',
                engineType: g.engine_type || 'snake',
                fallbackEngine: g.fallback_engine || 'snake',
                emulatorCore: g.emulator_core || 'arcade',
                featured: Boolean(g.featured),
                plays: g.plays || 0,
                avgRating: Number(g.avg_rating || 4.5),
                tags: g.tags || [],
              }))
            : prev.games,
          users: profilesRes.data?.length
            ? profilesRes.data.map((u) => ({
                id: u.id,
                username: u.username,
                displayName: u.display_name || u.username,
                email: u.email || '',
                avatarUrl: u.avatar_url || MOCK_USERS[0].avatarUrl,
                bio: u.bio || '',
                joinedAt: u.created_at,
                favoriteGameIds: u.favorite_game_ids || [],
                badges: u.badges || ['first-quarter'],
                totalPlays: u.total_plays || 0,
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
                score: s.score,
                level: s.level || 1,
                verified: Boolean(s.verified),
                createdAt: s.created_at,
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
                content: m.content,
                isSystem: Boolean(m.is_system),
                createdAt: m.created_at,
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
                rating: r.rating,
                title: r.title,
                content: r.content,
                likes: r.likes || 0,
                likedBy: [],
                createdAt: r.created_at,
                comments: [],
              }))
            : prev.reviews,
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

  /** Increment play count for a game. */
  const incrementGamePlays = useCallback((gameId) => {
    setState((prev) => ({
      ...prev,
      games: prev.games.map((g) => (g.id === gameId ? { ...g, plays: g.plays + 1 } : g)),
    }));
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
        return {
          ...u,
          badges: Array.from(badgeSet),
          totalPlays: (u.totalPlays || 0) + 1,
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
        return {
          ...r,
          likes: Math.max(0, r.likes + (hasLiked ? -1 : 1)),
          likedBy: hasLiked ? likedBy.filter((id) => id !== userId) : [...likedBy, userId],
        };
      }),
    }));
  }, []);

  /** Add a top-level comment or nested reply on a review. */
  const addReviewComment = useCallback(({ reviewId, parentCommentId = null, content, user }) => {
    if (!user || !content.trim()) return;
    const newComment = {
      id: makeId('cmt'),
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      content: content.trim(),
      createdAt: new Date().toISOString(),
      replies: [],
    };
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => {
        if (r.id !== reviewId) return r;
        if (!parentCommentId) {
          return { ...r, comments: [...(r.comments || []), newComment] };
        }
        return { ...r, comments: insertNestedReply(r.comments || [], parentCommentId, newComment) };
      }),
    }));
  }, []);

  /** Publish a new Community Hub post with optional screenshot. */
  const addCommunityPost = useCallback(({ title, content, category, gameId, screenshotUrl, user }) => {
    if (!user || !title.trim() || !content.trim()) return { ok: false };

    const post = {
      id: makeId('post'),
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      category: category || 'Showcase',
      gameId: gameId || null,
      title: title.trim(),
      content: content.trim(),
      screenshotUrl: screenshotUrl || null,
      likes: 0,
      likedBy: [],
      createdAt: new Date().toISOString(),
      comments: [],
    };

    setState((prev) => {
      const users = prev.users.map((u) => {
        if (u.id !== user.id) return u;
        const badgeSet = new Set(u.badges || []);
        badgeSet.add('community-pillar');
        return { ...u, badges: Array.from(badgeSet) };
      });
      return {
        ...prev,
        posts: [post, ...prev.posts],
        users,
      };
    });

    return { ok: true, post };
  }, []);

  /** Toggle like on a community post. */
  const togglePostLike = useCallback((postId, userId) => {
    if (!userId) return;
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        const likedBy = p.likedBy || [];
        const hasLiked = likedBy.includes(userId);
        return {
          ...p,
          likes: Math.max(0, p.likes + (hasLiked ? -1 : 1)),
          likedBy: hasLiked ? likedBy.filter((id) => id !== userId) : [...likedBy, userId],
        };
      }),
    }));
  }, []);

  /** Add a top-level comment or nested reply on a community post. */
  const addPostComment = useCallback(({ postId, parentCommentId = null, content, user }) => {
    if (!user || !content.trim()) return;
    const newComment = {
      id: makeId('pcmt'),
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      content: content.trim(),
      createdAt: new Date().toISOString(),
      replies: [],
    };
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        if (!parentCommentId) {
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
