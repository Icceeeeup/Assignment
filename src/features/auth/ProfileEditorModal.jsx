import { useState, useEffect } from 'react';
import { Upload, Check, Image as ImageIcon } from 'lucide-react';
import { Modal } from '../../components';
import { AVATAR_PRESETS } from '../../lib/artwork';
import { useAuth } from './AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';

/**
 * ProfileEditorModal allows the signed-in user to customize Display Name,
 * Bio, and Avatar (preset SVG icon, image URL, or direct file upload).
 */

export function ProfileEditorModal({ isOpen, onClose }) {
  const { currentUser, updateProfile } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen && currentUser) {
      setDisplayName(currentUser.displayName || '');
      setBio(currentUser.bio || '');
      setAvatarUrl(currentUser.avatarUrl || AVATAR_PRESETS[0].url);
      setCustomUrl('');
    }
  }, [isOpen, currentUser]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;

    if (isSupabaseConfigured && supabase) {
      const ext = file.name.split('.').pop();
      const filePath = `${currentUser.id}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('avatars').upload(filePath, file, { upsert: true });
      if (!error) {
        const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
        if (data?.publicUrl) {
          setAvatarUrl(data.publicUrl);
          return;
        }
      }
    }

    // Fallback: inline Data URL preview for Demo Mode
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAvatarUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile({
      displayName: displayName.trim() || currentUser.displayName,
      bio: bio.trim(),
      avatarUrl: customUrl.trim() || avatarUrl,
    });
    setSaving(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Player Card"
      subtitle="Update your RetroVerse avatar, display name, and arcade bio."
      accent="cyan"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Live Preview */}
        <div className="flex items-center gap-4 rounded-2xl border border-[#232846] bg-[#141729] p-4">
          <img
            src={customUrl.trim() || avatarUrl}
            alt="Avatar preview"
            className="h-16 w-16 rounded-2xl border-2 border-[#00f0ff]/60 object-cover"
          />
          <div>
            <p className="font-display text-lg font-bold text-white">
              {displayName || currentUser?.displayName}
            </p>
            <p className="font-mono text-xs text-[#00f0ff]">@{currentUser?.username}</p>
          </div>
        </div>

        {/* Preset Avatars */}
        <div>
          <label className="mb-2 block font-mono text-xs uppercase text-slate-400">
            Choose Retro Avatar
          </label>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
            {AVATAR_PRESETS.map((preset) => {
              const selected = !customUrl.trim() && avatarUrl === preset.url;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setAvatarUrl(preset.url);
                    setCustomUrl('');
                  }}
                  title={preset.label}
                  className={`relative overflow-hidden rounded-xl border-2 p-1 transition ${
                    selected
                      ? 'border-[#00f0ff] bg-[#00f0ff]/10 shadow-[0_0_12px_rgba(0,240,255,0.3)]'
                      : 'border-[#232846] bg-[#07080f] hover:border-slate-500'
                  }`}
                >
                  <img src={preset.url} alt={preset.label} className="aspect-square w-full rounded-lg object-cover" />
                  {selected && (
                    <span className="absolute right-1.5 bottom-1.5 rounded-full bg-[#00f0ff] p-0.5 text-[#07080f]">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Upload or Custom URL */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-xs uppercase text-slate-400">
              Custom Avatar URL
            </label>
            <div className="relative">
              <ImageIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-[#232846] bg-[#07080f] py-2 pr-3 pl-9 text-sm text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-xs uppercase text-slate-400">
              Or Upload Image
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#232846] bg-[#07080f] py-2 text-sm text-slate-300 transition hover:border-[#00f0ff]/60 hover:text-[#00f0ff]">
              <Upload className="h-4 w-4" />
              Choose File
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>

        {/* Display Name & Bio */}
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-slate-400">
            Display Name
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={32}
            className="w-full rounded-xl border border-[#232846] bg-[#07080f] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00f0ff]"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-slate-400">
            Player Bio
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            maxLength={220}
            placeholder="Share your favorite console, genres, or high-score goals..."
            className="w-full rounded-xl border border-[#232846] bg-[#07080f] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
          />
          <p className="mt-1 text-right font-mono text-[11px] text-slate-500">{bio.length}/220</p>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#232846] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#232846] px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#00f0ff] px-5 py-2 font-display text-sm font-bold text-[#07080f] transition hover:bg-[#5df7ff] disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
