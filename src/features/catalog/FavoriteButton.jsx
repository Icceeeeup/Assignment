import { Heart } from 'lucide-react';
import { useAuth } from '../auth';
import { useRetroData } from '../../lib/RetroDataContext';

/**
 * Bookmark / Favorite toggle button for any game.
 * Prompts the login modal when clicked by a guest.
 */

export function FavoriteButton({ gameId, showLabel = false, className = '' }) {
  const { currentUser, openAuthModal } = useAuth();
  const { toggleFavorite } = useRetroData();

  const isFavorite = Boolean(currentUser && (currentUser.favoriteGameIds || []).includes(gameId));

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    toggleFavorite(gameId, currentUser.id);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isFavorite ? 'Remove from favorites' : 'Bookmark game'}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${
        isFavorite
          ? 'border-[#ff2e93]/70 bg-[#ff2e93]/15 text-[#ff2e93] shadow-[0_0_16px_rgba(255,46,147,0.3)]'
          : 'border-[#232846] bg-[#141729] text-slate-200 hover:border-[#ff2e93]/60 hover:text-[#ff2e93]'
      } ${className}`}
    >
      <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#ff2e93]' : ''}`} />
      {showLabel && <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>}
    </button>
  );
}
