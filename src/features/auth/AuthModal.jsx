import { useState, useEffect } from 'react';
import { LogIn, UserPlus, Sparkles, AlertCircle } from 'lucide-react';
import { Modal } from '../../components';
import { useAuth } from './AuthContext';
import { useRetroData } from '../../lib/RetroDataContext';

/**
 * Login / Signup Modal wired to AuthContext.
 * Shows 1-click Demo Player switchers whenever Supabase isn't configured.
 */

export function AuthModal() {
  const {
    authModalOpen,
    authModalMode,
    setAuthModalMode,
    closeAuthModal,
    login,
    signup,
    loginAsDemoUser,
  } = useAuth();
  const { users, isLiveDb } = useRetroData();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setError('');
  }, [authModalMode, authModalOpen]);

  const isSignup = authModalMode === 'signup';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter an email address or username.');
      return;
    }
    if (isLiveDb && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (isSignup && !username.trim()) {
      setError('Please choose a player handle.');
      return;
    }

    setSubmitting(true);
    const result = isSignup
      ? await signup({ email, password, username, displayName })
      : await login(email, password);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Authentication failed.');
    }
  };

  return (
    <Modal
      isOpen={authModalOpen}
      onClose={closeAuthModal}
      title={isSignup ? 'Join RetroVerse' : 'Insert Coin — Sign In'}
      subtitle={
        isSignup
          ? 'Create your arcade passport to log scores and climb leaderboards.'
          : 'Welcome back! Sign in to submit high scores, review games, and chat.'
      }
      accent={isSignup ? 'magenta' : 'cyan'}
      maxWidth="md"
    >
      {/* Mode Switcher */}
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-[#232846] bg-[#07080f] p-1">
        <button
          type="button"
          onClick={() => setAuthModalMode('login')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-display text-sm font-bold transition ${
            !isSignup ? 'bg-[#00f0ff] text-[#07080f]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <LogIn className="h-4 w-4" />
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setAuthModalMode('signup')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-display text-sm font-bold transition ${
            isSignup ? 'bg-[#ff2e93] text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <UserPlus className="h-4 w-4" />
          Create Account
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#ff2e93]/50 bg-[#ff2e93]/10 p-3 text-sm text-[#ff8ac4]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {isSignup && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase text-slate-400">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="arcade_ace"
                className="w-full rounded-xl border border-[#232846] bg-[#07080f] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-mono text-xs uppercase text-slate-400">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Jordan Lee"
                className="w-full rounded-xl border border-[#232846] bg-[#07080f] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
              />
            </div>
          </div>
        )}

        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-slate-400">
            {isSignup ? 'Email Address' : 'Email or Username'}
          </label>
          <input
            type={isSignup ? 'email' : 'text'}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={isSignup ? 'player@retroverse.gg' : 'pixelvortex or alex@retroverse.gg'}
            className="w-full rounded-xl border border-[#232846] bg-[#07080f] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-slate-400">
            Password {!isLiveDb && <span className="text-slate-600">(any in Demo Mode)</span>}
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-[#232846] bg-[#07080f] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={`w-full rounded-xl py-2.5 font-display text-sm font-bold tracking-wide transition disabled:opacity-50 ${
            isSignup
              ? 'bg-[#ff2e93] text-white hover:bg-[#ff4da3]'
              : 'bg-[#00f0ff] text-[#07080f] hover:bg-[#5df7ff]'
          }`}
        >
          {submitting
            ? 'Connecting...'
            : isSignup
              ? 'Create RetroVerse Account'
              : 'Enter the Arcade'}
        </button>
      </form>

      {/* One-Click Demo Player Switcher */}
      {!isLiveDb && (
        <div className="mt-6 border-t border-[#232846] pt-4">
          <p className="mb-2.5 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#ffb800]">
            <Sparkles className="h-3.5 w-3.5" />
            Quick Demo Login (No Password Needed)
          </p>
          <div className="flex flex-wrap gap-2">
            {users.slice(0, 5).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => loginAsDemoUser(u.username)}
                className="flex items-center gap-2 rounded-xl border border-[#232846] bg-[#141729] px-2.5 py-1.5 text-xs text-slate-200 transition hover:border-[#00f0ff]/60 hover:text-white"
              >
                <img src={u.avatarUrl} alt={u.username} className="h-5 w-5 rounded-md object-cover" />
                <span className="font-mono">@{u.username}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}
