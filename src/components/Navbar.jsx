import { useState, useRef, useEffect, useMemo } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Trophy,
  MessageSquare,
  Menu,
  X,
  User,
  LogOut,
  Edit3,
  Database,
  MessagesSquare,
  ChevronDown,
  Search,
  Star,
  Cpu,
} from 'lucide-react';
import { useAuth } from '../features/auth';
import { useRetroData } from '../lib/RetroDataContext';
import { Modal } from './Modal';
import { Badge } from './Badge';

/**
 * Sticky top Navigation Bar featuring:
 * - RetroVerse Orbitron brand mark
 * - Primary nav links (Discover, Leaderboards, Community)
 * - Quick search trigger + modal (Ctrl/Cmd+K)
 * - Logged-in user avatar dropdown (or Login / Join Hub buttons)
 * - Mobile hamburger drawer with links, search, lounge, and auth actions
 */

const NAV_LINKS = [
  { to: '/', label: 'Discover', icon: Compass, end: true },
  { to: '/leaderboards', label: 'Leaderboards', icon: Trophy },
  { to: '/community', label: 'Community', icon: MessageSquare },
];

export function Navbar({ onToggleSidebar, onToggleChat, isChatOpen }) {
  const { currentUser, isAuthenticated, openAuthModal, logout } = useAuth();
  const { isLiveDb, messages, games, users } = useRetroData();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // Close avatar dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Global keyboard shortcut (Ctrl+K / Cmd+K) for Quick Search
  useEffect(() => {
    const handleShortcut = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  const matchedGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return games.slice(0, 6);
    return games.filter(
      (g) =>
        (g.title || '').toLowerCase().includes(q) ||
        (g.console || g.platform || '').toLowerCase().includes(q) ||
        (g.genre || '').toLowerCase().includes(q)
    );
  }, [games, searchQuery]);

  const matchedUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users.slice(0, 4);
    return users.filter(
      (u) =>
        (u.username || '').toLowerCase().includes(q) ||
        (u.displayName || '').toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  const goTo = (path) => {
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#232846]/90 bg-[#07080f]/88 shadow-[0_6px_30px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        {/* Subtle neon accent hairline */}
        <div
          aria-hidden="true"
          className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#00f0ff]/60 to-transparent"
        />

        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 lg:px-6">
          {/* Left: Sidebar Trigger (lg-) + Brand Mark */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {onToggleSidebar && (
              <button
                type="button"
                onClick={onToggleSidebar}
                className="hidden rounded-xl border border-[#232846] bg-[#0e101c] p-2 text-slate-300 transition hover:border-[#00f0ff]/50 hover:text-white md:inline-flex lg:hidden"
                aria-label="Toggle console sidebar"
              >
                <Cpu className="h-5 w-5" />
              </button>
            )}

            <Link to="/" className="group flex items-center gap-2.5">
              <img
                src={`${import.meta.env.BASE_URL}logo.jpg`}
                alt="RetroVerse logo"
                className="h-9 w-9 rounded-xl border border-[#00f0ff]/55 object-cover neon-glow-cyan transition group-hover:scale-105"
              />
              <div className="leading-none">
                <span className="block font-display text-base font-extrabold tracking-widest text-white sm:text-lg">
                  RETRO<span className="text-[#00f0ff] neon-text-cyan">VERSE</span>
                </span>
                <span className="block font-pixel text-[7px] tracking-widest text-[#ff2e93]">
                  ARCADE HUB
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Desktop Primary Navigation */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {NAV_LINKS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider transition ${
                    isActive
                      ? 'border border-[#00f0ff]/50 bg-[#00f0ff]/12 text-[#00f0ff] neon-glow-cyan'
                      : 'border border-transparent text-slate-300 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Quick Search, DB Status, Lounge Chat, Auth & Mobile Drawer */}
          <div className="flex items-center gap-2">
            {/* Quick Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#232846] bg-[#0e101c] px-2.5 py-2 text-xs text-slate-300 transition hover:border-[#00f0ff]/60 hover:text-white sm:px-3"
              aria-label="Quick search"
            >
              <Search className="h-4 w-4 text-[#00f0ff]" />
              <span className="hidden lg:inline">Search</span>
              <kbd className="hidden rounded border border-[#232846] bg-[#07080f] px-1.5 py-0.5 font-mono text-[10px] text-slate-400 xl:inline">
                ⌘K
              </kbd>
            </button>

            {/* DB Mode Indicator */}
            <span
              title={
                isLiveDb
                  ? 'Connected to live Supabase PostgreSQL & Realtime'
                  : 'Running with local mock data — add .env keys to connect Supabase'
              }
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide xl:inline-flex ${
                isLiveDb
                  ? 'border-[#39ff14]/45 bg-[#39ff14]/10 text-[#39ff14]'
                  : 'border-[#ffb800]/45 bg-[#ffb800]/10 text-[#ffb800]'
              }`}
            >
              <Database className="h-3 w-3" />
              <span
                className={`h-1.5 w-1.5 rounded-full ${isLiveDb ? 'animate-pulse bg-[#39ff14]' : 'bg-[#ffb800]'}`}
              />
              {isLiveDb ? 'Live DB' : 'Demo'}
            </span>

            {/* Arcade Lounge Chat Drawer Toggle */}
            <button
              type="button"
              onClick={onToggleChat}
              className={`relative hidden items-center gap-2 rounded-xl border px-3 py-2 font-display text-xs font-bold uppercase tracking-wide transition sm:inline-flex ${
                isChatOpen
                  ? 'border-[#ff2e93]/65 bg-[#ff2e93]/15 text-[#ff2e93] neon-glow-magenta'
                  : 'border-[#232846] bg-[#0e101c] text-slate-200 hover:border-[#ff2e93]/55 hover:text-white'
              }`}
              aria-label="Toggle Arcade Lounge chat"
            >
              <MessagesSquare className="h-4 w-4" />
              <span className="hidden lg:inline">Lounge</span>
              <span className="flex h-2 w-2 rounded-full bg-[#39ff14] shadow-[0_0_8px_#39ff14]" />
              <span className="sr-only">{messages.length} messages</span>
            </button>

            {/* Auth Avatar Dropdown / Login Button (desktop + tablet) */}
            <div className="hidden items-center gap-2 sm:flex">
              {isAuthenticated && currentUser ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((o) => !o)}
                    className="flex items-center gap-2 rounded-xl border border-[#232846] bg-[#0e101c] py-1.5 pr-2.5 pl-1.5 transition hover:border-[#00f0ff]/60"
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                  >
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.displayName}
                      className="h-7 w-7 rounded-lg object-cover ring-1 ring-[#00f0ff]/50"
                    />
                    <span className="hidden max-w-[110px] truncate text-sm font-semibold text-white md:block">
                      {currentUser.displayName}
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-slate-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {menuOpen && (
                    <div
                      role="menu"
                      className="animate-modal-in absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-[#00f0ff]/25 bg-[#0e101c]/98 py-1.5 shadow-[0_18px_50px_rgba(0,0,0,0.75)] backdrop-blur-xl"
                    >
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
                <>
                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className="rounded-xl border border-[#232846] bg-[#0e101c] px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider text-slate-200 transition hover:border-[#00f0ff]/60 hover:text-white"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    className="rounded-xl bg-[#ff2e93] px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#ff4da3] hover:shadow-[0_0_18px_rgba(255,46,147,0.5)]"
                  >
                    Join Hub
                  </button>
                </>
              )}
            </div>

            {/* Mobile Hamburger Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex rounded-xl border border-[#232846] bg-[#0e101c] p-2 text-slate-200 transition hover:border-[#00f0ff]/60 hover:text-white md:hidden"
              aria-label="Open mobile menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Hamburger Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close mobile menu backdrop"
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <div className="fixed inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col border-l border-[#00f0ff]/25 bg-[#0e101c] shadow-[-16px_0_48px_rgba(0,0,0,0.8)]">
            <div className="flex items-center justify-between border-b border-[#232846] px-4 py-3.5">
              <div className="flex items-center gap-2">
                <img
                  src={`${import.meta.env.BASE_URL}logo.jpg`}
                  alt="RetroVerse logo"
                  className="h-7 w-7 rounded-lg border border-[#00f0ff]/50 object-cover"
                />
                <span className="font-display text-sm font-extrabold tracking-widest text-white">
                  RETRO<span className="text-[#00f0ff]">VERSE</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg border border-[#232846] p-1.5 text-slate-400 hover:text-white"
                aria-label="Close mobile menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-4">
              {/* Mobile Quick Search */}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchOpen(true);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl border border-[#232846] bg-[#07080f] px-3.5 py-2.5 text-sm text-slate-400 transition hover:border-[#00f0ff]/60 hover:text-white"
              >
                <Search className="h-4 w-4 text-[#00f0ff]" />
                Search games &amp; players...
              </button>

              {/* Nav Links */}
              <nav className="space-y-1">
                {NAV_LINKS.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 font-display text-sm font-bold uppercase tracking-wider transition ${
                        isActive
                          ? 'border border-[#00f0ff]/50 bg-[#00f0ff]/12 text-[#00f0ff]'
                          : 'border border-transparent text-slate-300 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </NavLink>
                ))}
              </nav>

              {/* Quick Actions */}
              <div className="space-y-2 border-t border-[#232846] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onToggleChat?.();
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-[#232846] bg-[#141729] px-3.5 py-2.5 text-sm font-semibold text-slate-200 hover:border-[#ff2e93]/55"
                >
                  <span className="inline-flex items-center gap-2">
                    <MessagesSquare className="h-4 w-4 text-[#ff2e93]" />
                    Arcade Lounge
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[#39ff14]" />
                </button>

                {onToggleSidebar && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onToggleSidebar();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl border border-[#232846] bg-[#141729] px-3.5 py-2.5 text-sm font-semibold text-slate-200 hover:border-[#00f0ff]/55"
                  >
                    <Cpu className="h-4 w-4 text-[#00f0ff]" />
                    Consoles &amp; Favorites
                  </button>
                )}
              </div>
            </div>

            {/* Mobile Auth Footer */}
            <div className="border-t border-[#232846] p-4">
              {isAuthenticated && currentUser ? (
                <div className="space-y-2">
                  <Link
                    to={`/profile/${currentUser.username}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl border border-[#232846] bg-[#141729] p-2.5"
                  >
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.displayName}
                      className="h-9 w-9 rounded-lg object-cover ring-1 ring-[#00f0ff]/50"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-white">
                        {currentUser.displayName}
                      </p>
                      <p className="truncate font-mono text-[11px] text-[#00f0ff]">
                        @{currentUser.username}
                      </p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#ff2e93]/40 bg-[#ff2e93]/10 py-2 font-display text-xs font-bold uppercase tracking-wider text-[#ff2e93]"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal('login');
                    }}
                    className="rounded-xl border border-[#232846] bg-[#141729] py-2.5 font-display text-xs font-bold uppercase tracking-wider text-slate-200"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal('signup');
                    }}
                    className="rounded-xl bg-[#ff2e93] py-2.5 font-display text-xs font-bold uppercase tracking-wider text-white"
                  >
                    Join Hub
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Search Modal (Ctrl/Cmd+K) */}
      <Modal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Quick Search"
        subtitle="Jump straight to any arcade cabinet or player profile."
        accent="cyan"
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#00f0ff]" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type a game title, console (GBA, NES...), or @username..."
              className="w-full rounded-xl border border-[#232846] bg-[#07080f] py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#00f0ff]"
            />
          </div>

          {/* Matching Games */}
          <div>
            <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Games ({matchedGames.length})
            </p>
            {matchedGames.length === 0 ? (
              <p className="rounded-xl border border-[#232846] bg-[#07080f] px-3 py-3 text-center text-xs text-slate-500">
                No matching cabinets found.
              </p>
            ) : (
              <div className="space-y-1.5">
                {matchedGames.slice(0, 6).map((game) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => goTo(`/play/${game.id}`)}
                    className="flex w-full items-center gap-3 rounded-xl border border-transparent bg-[#141729] p-2 text-left transition hover:border-[#00f0ff]/50"
                  >
                    <img
                      src={game.coverImage}
                      alt={game.title}
                      className="h-10 w-16 shrink-0 rounded-lg border border-[#232846] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-white">
                        {game.title}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-slate-400">
                        <Badge variant={game.accentColor || 'cyan'}>
                          {game.console || game.platform}
                        </Badge>
                        <span>{game.genre}</span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[#ffb800]">
                      <Star className="h-3 w-3 fill-[#ffb800]" />
                      {Number(game.avgRating || 0).toFixed(1)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Matching Players */}
          {matchedUsers.length > 0 && (
            <div>
              <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
                Players ({matchedUsers.length})
              </p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {matchedUsers.slice(0, 4).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => goTo(`/profile/${u.username}`)}
                    className="flex items-center gap-2.5 rounded-xl border border-transparent bg-[#141729] p-2 text-left transition hover:border-[#ff2e93]/50"
                  >
                    <img
                      src={u.avatarUrl}
                      alt={u.displayName}
                      className="h-8 w-8 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">{u.displayName}</p>
                      <p className="truncate font-mono text-[10px] text-[#00f0ff]">@{u.username}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
