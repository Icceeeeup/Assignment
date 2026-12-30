import { useState } from 'react';
import { Image as ImageIcon, Send, Upload, X } from 'lucide-react';
import { useToast } from '../../components';
import { SCREENSHOT_PRESETS } from '../../lib/artwork';
import { useRetroData } from '../../lib/RetroDataContext';
import { useAuth } from '../auth';

/**
 * PostComposer for the Community Hub supporting text posts, game tags,
 * category pills, and screenshot sharing (preset, URL, or file upload).
 */

const CATEGORIES = ['Showcase', 'High Score', 'Strategy', 'Discussion'];

export function PostComposer() {
  const { games, addCommunityPost } = useRetroData();
  const { currentUser, openAuthModal } = useAuth();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Showcase');
  const [gameId, setGameId] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setScreenshotUrl(reader.result);
        setShowPicker(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    if (!title.trim() || !content.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await addCommunityPost({
        title,
        content,
        category,
        gameId: gameId || null,
        screenshotUrl: screenshotUrl || null,
        user: currentUser,
      });
      if (res?.persistedToDb === false && res?.error) {
        toast.warning('Saved locally only', res.error);
        setTitle('');
        setContent('');
        setScreenshotUrl('');
        setShowPicker(false);
      } else if (res?.ok !== false) {
        toast.success('Post published!');
        setTitle('');
        setContent('');
        setScreenshotUrl('');
        setShowPicker(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-2xl border border-[#232846] bg-[#141729] p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-base font-bold text-white">Share with the Arcade</h3>
        <div className="flex flex-wrap gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] transition ${
                category === cat
                  ? 'border-[#ff2e93]/60 bg-[#ff2e93]/15 text-[#ff2e93]'
                  : 'border-[#232846] bg-[#0e101c] text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Headline — e.g. Just hit a 20k combo on Cyber Breakout!"
        className="w-full rounded-xl border border-[#232846] bg-[#07080f] px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
      />

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
        placeholder="Share your strategy, challenge rivals, or drop a tournament update..."
        className="w-full rounded-xl border border-[#232846] bg-[#07080f] px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
      />

      {screenshotUrl && (
        <div className="relative overflow-hidden rounded-xl border border-[#232846]">
          <img src={screenshotUrl} alt="Attached screenshot" className="max-h-56 w-full object-cover" />
          <button
            type="button"
            onClick={() => setScreenshotUrl('')}
            className="absolute top-2 right-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-[#ff2e93]"
            aria-label="Remove screenshot"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {showPicker && (
        <div className="space-y-2.5 rounded-xl border border-[#232846] bg-[#0e101c] p-3">
          <p className="font-mono text-[11px] uppercase text-slate-400">Pick a Retro Snapshot or Upload</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SCREENSHOT_PRESETS.map((shot) => (
              <button
                key={shot.id}
                type="button"
                onClick={() => {
                  setScreenshotUrl(shot.url);
                  setShowPicker(false);
                }}
                className="overflow-hidden rounded-lg border border-[#232846] transition hover:border-[#00f0ff]"
              >
                <img src={shot.url} alt={shot.label} className="aspect-[2/1] w-full object-cover" />
              </button>
            ))}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#232846] px-3 py-1.5 text-xs text-slate-300 hover:border-[#00f0ff] hover:text-[#00f0ff]">
            <Upload className="h-3.5 w-3.5" />
            Upload Screenshot File
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={gameId}
            onChange={(e) => setGameId(e.target.value)}
            className="rounded-xl border border-[#232846] bg-[#0e101c] px-3 py-2 font-mono text-xs text-slate-200 outline-none focus:border-[#00f0ff]"
          >
            <option value="">General Topic</option>
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowPicker((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#232846] bg-[#0e101c] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-[#00f0ff]/60 hover:text-white"
          >
            <ImageIcon className="h-4 w-4 text-[#00f0ff]" />
            Screenshot
          </button>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-[#00f0ff] px-4 py-2 font-display text-sm font-bold text-[#07080f] transition hover:bg-[#5df7ff] disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {submitting ? 'Publishing...' : 'Publish Post'}
        </button>
      </div>
    </form>
  );
}
