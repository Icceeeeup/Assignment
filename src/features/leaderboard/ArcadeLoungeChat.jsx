import { useState, useRef, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Send, Hash, Crown } from 'lucide-react';
import { CHAT_CHANNELS } from '../../lib/mockData';
import { useRetroData } from '../../lib/RetroDataContext';
import { useAuth } from '../auth';

/**
 * Live Arcade Lounge Chat component.
 * Used both inside the global collapsible chat drawer (Layout)
 * and as the sticky sidebar on `/community`.
 */

export function ArcadeLoungeChat({ embedded = false }) {
  const { messages, sendChatMessage } = useRetroData();
  const { currentUser, openAuthModal } = useAuth();
  const [channel, setChannel] = useState('arcade-lounge');
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  const channelMessages = useMemo(
    () => messages.filter((m) => (m.channel || 'arcade-lounge') === channel),
    [messages, channel]
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channelMessages.length, channel]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    if (!input.trim()) return;
    const text = input;
    setInput('');
    await sendChatMessage({ content: text, channel, user: currentUser });
  };

  return (
    <div className={`flex h-full flex-col ${embedded ? '' : 'rounded-2xl border border-[#232846] bg-[#0e101c]'}`}>
      {/* Channel Selector */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[#232846] px-2.5 py-2">
        {CHAT_CHANNELS.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => setChannel(ch.id)}
            className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-[11px] transition ${
              channel === ch.id
                ? 'bg-[#00f0ff]/15 text-[#00f0ff] border border-[#00f0ff]/35'
                : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <Hash className="h-3 w-3" />
            {ch.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
        {channelMessages.length === 0 ? (
          <p className="py-6 text-center font-mono text-xs text-slate-500">
            Quiet in #{channel} — start the conversation!
          </p>
        ) : (
          channelMessages.map((msg) => {
            if (msg.isSystem) {
              return (
                <div
                  key={msg.id}
                  className="flex items-center gap-2 rounded-xl border border-[#ffb800]/40 bg-[#ffb800]/10 px-3 py-2 text-xs text-[#ffb800]"
                >
                  <Crown className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-mono">{msg.content}</span>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-start gap-2.5">
                <Link to={`/profile/${msg.username}`} className="shrink-0">
                  <img
                    src={msg.avatarUrl}
                    alt={msg.displayName}
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <Link
                      to={`/profile/${msg.username}`}
                      className="text-xs font-bold text-[#00f0ff] hover:underline"
                    >
                      @{msg.username}
                    </Link>
                    <span className="font-mono text-[10px] text-slate-500">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="mt-0.5 break-words text-xs leading-relaxed text-slate-200">
                    {msg.content}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex gap-2 border-t border-[#232846] p-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={currentUser ? `Message #${channel}...` : 'Sign in to chat...'}
          className="min-w-0 flex-1 rounded-xl border border-[#232846] bg-[#07080f] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#00f0ff]"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="inline-flex items-center justify-center rounded-xl bg-[#ff2e93] px-3 py-2 text-white transition hover:bg-[#ff4da3]"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
