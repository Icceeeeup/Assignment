import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Compass,
  Trophy,
  MessageSquare,
  Heart,
  Cpu,
  X,
  User,
  Radio,
} from 'lucide-react';
import { GAME_CONSOLES } from '../lib/mockData';
import { useRetroData } from '../lib/RetroDataContext';
import { useAuth } from '../features/auth';

/**
 * Responsive Sidebar with primary routes, console shortcut filters,
 * bookmarked games quick-launch list, and online players indicator.
 */

const SIDEBAR_NAV = [
  { to: '/', label: 'Discovery Feed', icon: Compass, end: true },
  { to: '/leaderboards', label: 'Hall of Fame', icon: Trophy },
  { to: '/community', label: 'Social Hub', icon: MessageSquare },
];

export function Sidebar({ isOpen, onClose }) {
  const { games, users } = useRetroData();
  const { currentUser } = useAuth();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const activeConsole = searchParams.get('console') || 'All';

  const favoriteGames = currentUser
    ? games.filter((g) => (currentUser.favoriteGameIds || []).includes(g.id))
    : [];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <button
          type="button"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 flex h-full w-64 shrink-0 flex-col border-r border-[#232846] bg-[#0e101c] transition-transform duration-300 lg:sticky lg:top-16 lg:z-20 lg:h-[calc(100vh-4rem)] lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#232846] px-4 py-3 lg:hidden">
          <span className="font-display text-base font-bold text-white">
            RETRO<span className="text-[#00f0ff]">VERSE</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* Primary Routes */}
          <div>
            <p className="mb-2 px-3 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Navigate
            </p>
            <nav className="space-y-1">
              {SIDEBAR_NAV.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/30'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
              {currentUser && (
                <NavLink
                  to={`/profile/${currentUser.username}`}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#a855f7]/15 text-[#c084fc] border border-[#a855f7]/40'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                    }`
                  }
                >
                  <User className="h-4 w-4" />
                  My Player Card
                </NavLink>
              )}
            </nav>
          </div>

          {/* Quick Console Filters */}
          <div>
            <p className="mb-2 flex items-center gap-1.5 px-3 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
              <Cpu className="h-3 w-3" /> Consoles
            </p>
            <div className="space-y-0.5">
              {GAME_CONSOLES.map((consoleName) => {
                const isSelected = location.pathname === '/' && activeConsole === consoleName;
                const count =
                  consoleName === 'All'
                    ? games.length
                    : games.filter((g) => g.console === consoleName).length;
                const targetUrl =
                  consoleName === 'All' ? '/' : `/?console=${encodeURIComponent(consoleName)}`;

                return (
                  <Link
                    key={consoleName}
                    to={targetUrl}
                    onClick={onClose}
                    className={`flex items-center justify-between rounded-lg px-3 py-1.5 font-mono text-xs transition ${
                      isSelected
                        ? 'bg-[#ff2e93]/15 text-[#ff2e93] border border-[#ff2e93]/35'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-100 border border-transparent'
                    }`}
                  >
                    <span>{consoleName === 'All' ? 'All Systems' : consoleName}</span>
                    <span className="rounded bg-[#141729] px-1.5 py-0.5 text-[10px] text-slate-400">
                      {count}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Favorite Games Quick List */}
          <div>
            <p className="mb-2 flex items-center gap-1.5 px-3 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
              <Heart className="h-3 w-3 text-[#ff2e93]" /> Favorites
            </p>
            {favoriteGames.length > 0 ? (
              <div className="space-y-1">
                {favoriteGames.map((game) => (
                  <Link
                    key={game.id}
                    to={`/play/${game.id}`}
                    onClick={onClose}
                    className="group flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition hover:bg-white/5"
                  >
                    <img
                      src={game.coverImage}
                      alt={game.title}
                      className="h-8 w-12 rounded-md border border-[#232846] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-200 group-hover:text-[#00f0ff]">
                        {game.title}
                      </p>
                      <p className="font-mono text-[10px] text-slate-500">{game.console}</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="px-3 text-xs text-slate-500">
                Heart any cabinet to pin it here for instant launch.
              </p>
            )}
          </div>
        </div>

        {/* Footer: Registered Members */}
        <div className="border-t border-[#232846] p-3">
          <div className="rounded-xl border border-[#232846] bg-[#141729] p-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#39ff14]">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                {users.length} {users.length === 1 ? 'Player' : 'Players'}
              </span>
              <span className="font-mono text-[10px] text-slate-500">MEMBERS</span>
            </div>
            <div className="mt-2.5 flex -space-x-2">
              {users.slice(0, 5).map((u) => (
                <Link
                  key={u.id}
                  to={`/profile/${u.username}`}
                  title={`@${u.username}`}
                  className="rounded-full ring-2 ring-[#141729] transition hover:z-10 hover:scale-110"
                >
                  <img
                    src={u.avatarUrl}
                    alt={u.displayName}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
