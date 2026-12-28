import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CornerDownRight, Send } from 'lucide-react';
import { useAuth } from '../auth';

/**
 * Recursive nested comment thread with neon vertical guide lines
 * and inline reply composers. Reused for both Game Reviews and Community Posts.
 */

function formatTimeAgo(iso) {
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function CommentNode({ comment, onReply, depth = 0 }) {
  const { currentUser, openAuthModal } = useAuth();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    if (!replyText.trim()) return;
    onReply(comment.id, replyText.trim());
    setReplyText('');
    setReplyOpen(false);
  };

  return (
    <div className={depth > 0 ? 'ml-5 border-l border-[#232846] pl-4 sm:ml-7' : ''}>
      <div className="rounded-xl border border-[#232846]/80 bg-[#0e101c] p-3">
        <div className="flex items-start gap-2.5">
          <Link to={`/profile/${comment.username}`} className="shrink-0">
            <img
              src={comment.avatarUrl}
              alt={comment.displayName}
              className="h-7 w-7 rounded-lg object-cover"
            />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                to={`/profile/${comment.username}`}
                className="font-semibold text-white hover:text-[#00f0ff]"
              >
                {comment.displayName}
              </Link>
              <span className="font-mono text-[11px] text-[#00f0ff]/80">@{comment.username}</span>
              <span className="font-mono text-[10px] text-slate-500">
                {formatTimeAgo(comment.createdAt)}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-300">{comment.content}</p>
            {depth < 3 && (
              <button
                type="button"
                onClick={() => setReplyOpen((prev) => !prev)}
                className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 transition hover:text-[#00f0ff]"
              >
                <CornerDownRight className="h-3 w-3" />
                Reply
              </button>
            )}
          </div>
        </div>

        {replyOpen && (
          <form onSubmit={handleSubmit} className="mt-2.5 flex gap-2 pl-9">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Reply to @${comment.username}...`}
              autoFocus
              className="flex-1 rounded-lg border border-[#232846] bg-[#07080f] px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-[#00f0ff] px-3 py-1.5 text-xs font-bold text-[#07080f]"
            >
              <Send className="h-3 w-3" />
            </button>
          </form>
        )}
      </div>

      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-2 space-y-2">
          {comment.replies.map((reply) => (
            <CommentNode key={reply.id} comment={reply} onReply={onReply} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CommentThread({ comments = [], onAddComment }) {
  const { currentUser, openAuthModal } = useAuth();
  const [text, setText] = useState('');

  const handleRootSubmit = (e) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    if (!text.trim()) return;
    onAddComment(null, text.trim());
    setText('');
  };

  return (
    <div className="space-y-3 pt-2">
      {comments.map((comment) => (
        <CommentNode
          key={comment.id}
          comment={comment}
          onReply={(parentId, replyContent) => onAddComment(parentId, replyContent)}
        />
      ))}

      <form onSubmit={handleRootSubmit} className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment to this thread..."
          className="flex-1 rounded-xl border border-[#232846] bg-[#07080f] px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#00f0ff]/40 bg-[#00f0ff]/10 px-3.5 py-2 font-mono text-xs font-semibold text-[#00f0ff] transition hover:bg-[#00f0ff] hover:text-[#07080f]"
        >
          <Send className="h-3.5 w-3.5" />
          Post
        </button>
      </form>
    </div>
  );
}
