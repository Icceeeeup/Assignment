import { useState, useRef, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Gamepad2,
  Compass,
  Trophy,
  MessageSquare,
  Menu,
  User,
  LogOut,
  Edit3,
  Database,
  MessagesSquare,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../features/auth';
import { useRetroData } from '../lib/RetroDataContext';

/**
 * Sticky top Navigation Bar with neon RetroVerse brand mark, route links,
 * live database status indicator, Arcade Lounge chat toggle, and Auth dropdown.
 */

const NAV_LINKS = [
  { to: '/', label: 'Discover', icon: Compass, end: true },
  { to: '/leaderboards', label: 'Leaderboards', icon: Trophy },
  { to: '/community', label: 'Community', icon: MessageSquare },
];

export function Navbar({ onToggleSidebar, onToggleChat, isChatOpen }) {
  const { currentUser, isAuthenticated, openAuthModal, logout } = useAuth();
  const { isLiveDb, messages } = useRetroData();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[#232846] bg-[#07080f]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 lg:px-6">
        {/* Left: Sidebar Trigger + Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="rounded-lg border border-[#232846] bg-[#0e101c] p-2 text-slate-300 transition hover:border-[#00f0ff]/50 hover:text-white lg:hidden"
            aria-label="Toggle navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/" className="group flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00f0ff]/50 bg-gradient-to-br from-[#00f0ff]/20 to-[#ff2e93]/20 text-[#00f0ff] shadow-[0_0_16px_rgba(0,240,255,0.28)] transition group-hover:scale-105">
              <Gamepad2 className="h-5 w-5" />
            </div>
            <div className="leading-none">
              <span className="block font-display text-lg font-bold tracking-wider text-white">
                RETRO<span className="text-[#00f0ff]">VERSE</span>
              </span>
              <span className="block font-pixel text-[8px] tracking-wider text-[#ff2e93]">
                ARCADE HUB
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Primary Navigation */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-display text-sm font-semibold transition ${
                  isActive
                    ? 'border border-[#00f0ff]/40 bg-[#00f0ff]/10 text-[#00f0ff] shadow-[0_0_14px_rgba(0,240,255,0.18)]'
                    : 'border border-transparent text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right: Status, Lounge Chat Toggle, Auth */}
        <div className="flex items-center gap-2.5">
          <span
            title={
              isLiveDb
                ? 'Connected to live Supabase PostgreSQL & Realtime'
                : 'Running with local mock data — add .env keys to connect Supabase'
            }
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold xl:inline-flex ${
              isLiveDb
                ? 'border-[#39ff14]/40 bg-[#39ff14]/10 text-[#39ff14]'
                : 'border-[#ffb800]/40 bg-[#ffb800]/10 text-[#ffb800]'
            }`}
          >
            <Database className="h-3 w-3" />
            <span
              className={`h-1.5 w-1.5 rounded-full ${isLiveDb ? 'bg-[#39ff14] animate-pulse' : 'bg-[#ffb800]'}`}
            />
            {isLiveDb ? 'Supabase Live' : 'Demo Mode'}
          </span>

          <button
            type="button"
            onClick={onToggleChat}
            className={`relative inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
              isChatOpen
                ? 'border-[#ff2e93]/60 bg-[#ff2e93]/15 text-[#ff2e93]'
                : 'border-[#232846] bg-[#0e101c] text-slate-200 hover:border-[#ff2e93]/50 hover:text-white'
            }`}
            aria-label="Toggle Arcade Lounge chat"
          >
            <MessagesSquare className="h-4 w-4" />
            <span className="hidden sm:inline">Lounge</span>
            <span className="flex h-2 w-2 rounded-full bg-[#39ff14] shadow-[0_0_8px_#39ff14]" />
            <span className="sr-only">{messages.length} messages</span>
          </button>

          {isAuthenticated && currentUser ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-xl border border-[#232846] bg-[#0e101c] py-1.5 pr-2.5 pl-1.5 transition hover:border-[#00f0ff]/50"
              >
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.displayName}
                  className="h-7 w-7 rounded-lg object-cover ring-1 ring-[#00f0ff]/40"
                />
                <span className="hidden max-w-[110px] truncate text-sm font-semibold text-white sm:block">
                  {currentUser.displayName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-[#232846] bg-[#0e101c] py-1.5 shadow-2xl">
                  <div className="border-b border-[#232846] px-4 py-2.5">
                    <p className="truncate font-display text-sm font-bold text-white">
                      {currentUser.displayName}
                    </p>
                    <p className="truncate font-mono text-xs text-[#00f0ff]">
                      @{currentUser.username}
                    </p>
                  </div>

                  <Link
                    to={`/profile/${currentUser.username}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/5 hover:text-white"
                  >
                    <User className="h-4 w-4 text-[#00f0ff]" />
                    View Player Card
                  </Link>

                  <Link
                    to={`/profile/${currentUser.username}?edit=1`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/5 hover:text-white"
                  >
                    <Edit3 className="h-4 w-4 text-[#a855f7]" />
                    Edit Avatar &amp; Bio
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-[#ff2e93] transition hover:bg-[#ff2e93]/10"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="rounded-xl border border-[#232846] bg-[#0e101c] px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-[#00f0ff]/50 hover:text-white"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="hidden rounded-xl bg-[#ff2e93] px-3.5 py-2 text-sm font-bold text-white transition hover:bg-[#ff4da3] hover:shadow-[0_0_16px_rgba(255,46,147,0.45)] sm:inline-flex"
              >
                Join Hub
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
