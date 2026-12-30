import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RetroDataProvider } from './lib/RetroDataContext';
import { Layout, ErrorBoundary, ToastProvider } from './components';
import { AuthProvider, ProfilePage } from './features/auth';
import { HomePage } from './features/catalog';
import { ArcadeStagePage } from './features/arcade-player';
import { CommunityPage } from './features/social';
import { LeaderboardPage } from './features/leaderboard';

/**
 * RetroVerse Root Router (minimal by design — only global providers & routes).
 */
export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ToastProvider>
          <RetroDataProvider>
            <AuthProvider>
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/play/:gameId" element={<ArcadeStagePage />} />
                  <Route path="/leaderboards" element={<LeaderboardPage />} />
                  <Route path="/community" element={<CommunityPage />} />
                  <Route path="/profile/:username" element={<ProfilePage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </AuthProvider>
          </RetroDataProvider>
        </ToastProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
