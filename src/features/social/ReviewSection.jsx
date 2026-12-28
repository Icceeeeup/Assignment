import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star, ThumbsUp, MessageSquare, Send } from 'lucide-react';
import { useRetroData } from '../../lib/RetroDataContext';
import { useAuth } from '../auth';
import { CommentThread } from './CommentThread';

/**
 * Game Review & Star-Rating section embedded on `/play/:gameId`.
 * Includes rating distribution bars, interactive 1-5 star picker,
 * like toggles, and expandable nested comment threads.
 */

export function ReviewSection({ gameId }) {
  const { reviews, addReview, toggleReviewLike, addReviewComment } = useRetroData();
  const { currentUser, openAuthModal } = useAuth();

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [openThreads, setOpenThreads] = useState({});

  const gameReviews = useMemo(
    () =>
      reviews
        .filter((r) => r.gameId === gameId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [reviews, gameId]
  );

  const avg = useMemo(() => {
    if (gameReviews.length === 0) return 0;
    return gameReviews.reduce((sum, r) => sum + r.rating, 0) / gameReviews.length;
  }, [gameReviews]);

  const distribution = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    gameReviews.forEach((r) => {
      counts[r.rating] = (counts[r.rating] || 0) + 1;
    });
    return counts;
  }, [gameReviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    if (!content.trim()) return;
    await addReview({ gameId, rating, title, content, user: currentUser });
    setTitle('');
    setContent('');
    setRating(5);
  };

  const toggleThread = (reviewId) => {
    setOpenThreads((prev) => ({ ...prev, [reviewId]: !prev[reviewId] }));
  };

  return (
    <section className="space-y-5 rounded-3xl border border-[#232846] bg-[#141729] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#232846] pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-white">Player Reviews &amp; Threads</h2>
          <p className="text-xs text-slate-400">
            Rate this cabinet, share strategy tips, and reply in nested threads.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-400">{gameReviews.length} Reviews</span>
      </div>

      {/* Rating Summary Card */}
      <div className="grid gap-4 rounded-2xl border border-[#232846] bg-[#0e101c] p-4 sm:grid-cols-12 sm:items-center">
        <div className="text-center sm:col-span-4 sm:border-r sm:border-[#232846]">
          <p className="font-display text-4xl font-bold text-white">
            {gameReviews.length ? avg.toFixed(1) : '—'}
          </p>
          <div className="mt-1 flex justify-center gap-0.5 text-[#ffb800]">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-4 w-4 ${star <= Math.round(avg) ? 'fill-[#ffb800]' : 'text-slate-700'}`}
              />
            ))}
          </div>
          <p className="mt-1 font-mono text-[11px] text-slate-500">
            Based on {gameReviews.length} review{gameReviews.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="space-y-1.5 sm:col-span-8">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = distribution[stars] || 0;
            const pct = gameReviews.length ? (count / gameReviews.length) * 100 : 0;
            return (
              <div key={stars} className="flex items-center gap-2 font-mono text-[11px]">
                <span className="w-6 text-slate-400">{stars}★</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#141729]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#ffb800] to-[#ff2e93]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-6 text-right text-slate-500">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Write a Review Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-2xl border border-[#232846] bg-[#0e101c] p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display text-sm font-bold text-white">Write a Review</p>
          <div className="flex items-center gap-1" role="group" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= (hoverRating || rating);
              return (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="p-0.5 transition hover:scale-110"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`h-5 w-5 ${active ? 'fill-[#ffb800] text-[#ffb800]' : 'text-slate-600'}`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Headline (e.g., Butter-smooth 60fps perfection)"
          className="w-full rounded-xl border border-[#232846] bg-[#07080f] px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          placeholder="Share what you loved, tips for high scores, or feedback..."
          className="w-full rounded-xl border border-[#232846] bg-[#07080f] px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#00f0ff] px-4 py-2 font-display text-sm font-bold text-[#07080f] transition hover:bg-[#5df7ff]"
          >
            <Send className="h-4 w-4" />
            {currentUser ? 'Post Review' : 'Sign In to Review'}
          </button>
        </div>
      </form>

      {/* Reviews List */}
      <div className="space-y-4">
        {gameReviews.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No reviews yet. Drop the first review above!
          </p>
        ) : (
          gameReviews.map((review) => {
            const hasLiked = Boolean(
              currentUser && (review.likedBy || []).includes(currentUser.id)
            );
            const showThread = openThreads[review.id] ?? (review.comments || []).length > 0;

            return (
              <article
                key={review.id}
                className="rounded-2xl border border-[#232846] bg-[#0b0d17] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Link to={`/profile/${review.username}`}>
                      <img
                        src={review.avatarUrl}
                        alt={review.displayName}
                        className="h-10 w-10 rounded-xl border border-[#232846] object-cover"
                      />
                    </Link>
                    <div>
                      <Link
                        to={`/profile/${review.username}`}
                        className="font-semibold text-white hover:text-[#00f0ff]"
                      >
                        {review.displayName}
                      </Link>
                      <p className="font-mono text-[11px] text-slate-500">
                        @{review.username} •{' '}
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-[#ffb800]">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${star <= review.rating ? 'fill-[#ffb800]' : 'text-slate-700'}`}
                      />
                    ))}
                  </div>
                </div>

                <h4 className="mt-3 font-display text-base font-bold text-white">{review.title}</h4>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">{review.content}</p>

                <div className="mt-3 flex items-center gap-4 border-t border-[#232846]/70 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) return openAuthModal('login');
                      toggleReviewLike(review.id, currentUser.id);
                    }}
                    className={`inline-flex items-center gap-1.5 font-mono text-xs transition ${
                      hasLiked ? 'text-[#00f0ff]' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <ThumbsUp className={`h-3.5 w-3.5 ${hasLiked ? 'fill-[#00f0ff]/30' : ''}`} />
                    {review.likes}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleThread(review.id)}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 transition hover:text-[#00f0ff]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    {(review.comments || []).length} Repl{(review.comments || []).length === 1 ? 'y' : 'ies'}
                  </button>
                </div>

                {showThread && (
                  <div className="mt-2">
                    <CommentThread
                      comments={review.comments || []}
                      onAddComment={(parentCommentId, text) =>
                        addReviewComment({
                          reviewId: review.id,
                          parentCommentId,
                          content: text,
                          user: currentUser,
                        })
                      }
                    />
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
