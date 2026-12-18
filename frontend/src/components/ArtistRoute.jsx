import { ShieldAlert } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import LoadingSpinner from './LoadingSpinner';

export default function ArtistRoute({ children }) {
  const { isAuthenticated, isArtist, isAuthLoading } = useAuth();
  const location = useLocation();

  if (isAuthLoading) {
    return <LoadingSpinner fullScreen label="Verifying artist access..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isArtist) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h2 className="text-2xl font-bold text-white">Artist Account Required</h2>
        <p className="mt-2 max-w-md text-sm text-[#b3b3b3]">
          This section is reserved for artist accounts to upload songs and manage
          albums.
        </p>
        <Link
          to="/"
          className="mt-6 rounded-full bg-[#1DB954] px-6 py-2.5 text-sm font-bold text-black transition hover:scale-105 hover:bg-[#1ed760]"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return children;
}
