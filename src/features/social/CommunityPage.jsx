import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ThumbsUp, MessageSquare, Gamepad2, Sparkles, Radio, Star } from 'lucide-react';
import { Badge } from '../../components';
import { useRetroData } from '../../lib/RetroDataContext';
import { useAuth } from '../auth';
import { ArcadeLoungeChat } from '../leaderboard';
import { PostComposer } from './PostComposer';
import { CommentThread } from './CommentThread';
import { ActivityFeed } from './ActivityFeed';

/**
 * CommunityPage (`/community`) — Social Hub
 * 2-column layout combining user posts & screenshots, global reviews tab,
 * live activity timeline, nested replies, and a sticky Arcade Lounge chat sidebar.
 */

const TABS = ['All Posts', 'Showcase', 'High Score', 'Strategy', 'Reviews', 'Activity Feed'];

export function CommunityPage() {
  const { posts, reviews, games, togglePostLike, addPostComment } = useRetroData();
  const { currentUser, openAuthModal } = useAuth();
  const [activeTab, setActiveTab] = useState('All Posts');
  const [expandedPosts, setExpandedPosts] = useState({});

  const filteredPosts = useMemo(() => {
    if (activeTab === 'All Posts') return posts;
    return posts.filter((p) => p.category === activeTab);
  }, [posts, activeTab]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[#ff2e93]">
            <Sparkles className="h-3.5 w-3.5" />
            RetroVerse Social
          </p>
          <h1 className="font-display text-3xl font-bold text-white">Community Hub</h1>
          <p className="text-sm text-slate-400">
            Share high-score screenshots, post strategies, and hang out live in the Arcade Lounge.
          </p>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Main Feed Column */}
        <div className="space-y-5 xl:col-span-8">
          <PostComposer />

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition ${
                  activeTab === tab
                    ? 'border-[#00f0ff]/60 bg-[#00f0ff]/15 text-[#00f0ff]'
                    : 'border-[#232846] bg-[#141729] text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === 'Activity Feed' ? (
            <ActivityFeed variant="list" limit={20} />
          ) : activeTab === 'Reviews' ? (
            <div className="space-y-4">
              {reviews.map((rev) => {
                const game = games.find((g) => g.id === rev.gameId);
                return (
                  <article key={rev.id} className="rounded-2xl border border-[#232846] bg-[#141729] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <Link to={`/profile/${rev.username}`}>
                          <img src={rev.avatarUrl} alt={rev.displayName} className="h-9 w-9 rounded-xl object-cover" />
                        </Link>
                        <div>
                          <Link to={`/profile/${rev.username}`} className="font-semibold text-white hover:text-[#00f0ff]">
                            {rev.displayName}
                          </Link>
                          <p className="font-mono text-[11px] text-slate-500">
                            reviewed{' '}
                            <Link to={`/play/${rev.gameId}`} className="text-[#ff2e93] hover:underline">
                              {game?.title || rev.gameId}
                            </Link>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 text-[#ffb800]">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`h-4 w-4 ${s <= rev.rating ? 'fill-[#ffb800]' : 'text-slate-700'}`} />
                        ))}
                      </div>
                    </div>
                    <h4 className="mt-3 font-display text-base font-bold text-white">{rev.title}</h4>
                    <p className="mt-1 text-sm text-slate-300">{rev.content}</p>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="space-y-5">
              {filteredPosts.map((post) => {
                const game = post.gameId ? games.find((g) => g.id === post.gameId) : null;
                const hasLiked = Boolean(
                  currentUser && (post.likedBy || []).includes(currentUser.id)
                );
                const showComments =
                  expandedPosts[post.id] ?? (post.comments || []).length > 0;

                return (
                  <article
                    key={post.id}
                    className="overflow-hidden rounded-2xl border border-[#232846] bg-[#141729]"
                  >
                    <div className="p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Link to={`/profile/${post.username}`}>
                            <img
                              src={post.avatarUrl}
                              alt={post.displayName}
                              className="h-10 w-10 rounded-xl border border-[#232846] object-cover"
                            />
                          </Link>
                          <div>
                            <Link
                              to={`/profile/${post.username}`}
                              className="font-semibold text-white hover:text-[#00f0ff]"
                            >
                              {post.displayName}
                            </Link>
                            <p className="font-mono text-[11px] text-slate-500">
                              @{post.username} • {new Date(post.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="magenta">{post.category}</Badge>
                          {game && (
                            <Link to={`/play/${game.id}`}>
                              <Badge variant={game.accentColor || 'cyan'} icon={Gamepad2}>
                                {game.title}
                              </Badge>
                            </Link>
                          )}
                        </div>
                      </div>

                      <h3 className="mt-3 font-display text-xl font-bold text-white">
                        {post.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                        {post.content}
                      </p>

                      {post.screenshotUrl && (
                        <div className="mt-4 overflow-hidden rounded-xl border border-[#232846] bg-[#07080f]">
                          <img
                            src={post.screenshotUrl}
                            alt={post.title}
                            className="w-full max-h-[340px] object-cover"
                            loading="lazy"
                          />
                        </div>
                      )}

                      <div className="mt-4 flex items-center gap-5 border-t border-[#232846]/80 pt-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (!currentUser) return openAuthModal('login');
                            togglePostLike(post.id, currentUser.id);
                          }}
                          className={`inline-flex items-center gap-1.5 font-mono text-xs transition ${
                            hasLiked ? 'text-[#ff2e93]' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          <ThumbsUp className={`h-4 w-4 ${hasLiked ? 'fill-[#ff2e93]/30' : ''}`} />
                          {post.likes} Likes
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedPosts((prev) => ({ ...prev, [post.id]: !showComments }))
                          }
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 transition hover:text-[#00f0ff]"
                        >
                          <MessageSquare className="h-4 w-4" />
                          {(post.comments || []).length} Comment
                          {(post.comments || []).length === 1 ? '' : 's'}
                        </button>
                      </div>

                      {showComments && (
                        <div className="mt-3">
                          <CommentThread
                            comments={post.comments || []}
                            onAddComment={(parentCommentId, text) =>
                              addPostComment({
                                postId: post.id,
                                parentCommentId,
                                content: text,
                                user: currentUser,
                              })
                            }
                          />
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Live Arcade Lounge Chat Sidebar */}
        <aside className="xl:col-span-4">
          <div className="overflow-hidden rounded-2xl border border-[#232846] bg-[#0e101c] xl:sticky xl:top-20">
            <div className="flex items-center justify-between border-b border-[#232846] bg-[#141729] px-4 py-3">
              <div>
                <h2 className="font-display text-base font-bold text-white">Arcade Lounge</h2>
                <p className="font-mono text-[10px] text-slate-400">Live player chat</p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#39ff14]">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                LIVE
              </span>
            </div>
            <div className="h-[560px]">
              <ArcadeLoungeChat embedded />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
