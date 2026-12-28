import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { X } from 'lucide-react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { AuthModal } from '../features/auth';
import { ArcadeLoungeChat } from '../features/leaderboard';

/**
 * Shared application shell composing Navbar, responsive Sidebar,
 * route content (<Outlet />), collapsible Arcade Lounge chat drawer,
 * and global AuthModal.
 */

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#07080f] text-slate-100 arcade-grid-bg">
      <Navbar
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        onToggleChat={() => setChatOpen((prev) => !prev)}
        isChatOpen={chatOpen}
      />

      <div className="mx-auto flex max-w-[1600px]">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      {/* Collapsible global Arcade Lounge Chat Drawer */}
      {chatOpen && (
        <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l border-[#232846] bg-[#0e101c] shadow-[-16px_0_48px_rgba(0,0,0,0.65)]">
          <div className="flex items-center justify-between border-b border-[#232846] px-4 py-3">
            <div>
              <h2 className="font-display text-base font-bold text-white">Arcade Lounge</h2>
              <p className="font-mono text-[11px] text-[#39ff14]">Live community chat</p>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              className="rounded-lg border border-[#232846] p-1.5 text-slate-400 transition hover:text-white"
              aria-label="Close Arcade Lounge chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="min-h-0 flex-1">
            <ArcadeLoungeChat embedded />
          </div>
        </div>
      )}

      <AuthModal />
    </div>
  );
}
