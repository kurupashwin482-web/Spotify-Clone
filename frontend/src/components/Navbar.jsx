import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  Mic2,
  User,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';

export default function Navbar({ onOpenMobileMenu }) {
  const { user, isAuthenticated, isArtist, logout } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showSuccess('Logged out successfully.');
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 bg-[#121212]/90 px-4 py-3.5 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-white/10 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-[#b3b3b3] transition hover:text-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => navigate(1)}
            aria-label="Go forward"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-[#b3b3b3] transition hover:text-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {isAuthenticated ? (
          <>
            {isArtist ? (
              <Link
                to="/artist/studio"
                className="hidden items-center gap-1.5 rounded-full bg-[#1DB954]/15 px-3.5 py-1.5 text-xs font-bold text-[#1DB954] ring-1 ring-[#1DB954]/30 transition hover:bg-[#1DB954]/25 sm:inline-flex"
              >
                <Mic2 className="h-3.5 w-3.5" />
                Artist Studio
              </Link>
            ) : null}

            <div className="flex items-center gap-2 rounded-full bg-[#242424] py-1 pr-3 pl-1.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1DB954] text-xs font-bold text-black">
                {user?.username?.charAt(0)?.toUpperCase() || (
                  <User className="h-4 w-4" />
                )}
              </span>
              <span className="max-w-[110px] truncate text-xs font-semibold text-white">
                {user?.username}
              </span>
              <span
                className={`hidden rounded-full px-2 py-0.5 text-[10px] font-bold uppercase sm:inline-block ${
                  isArtist
                    ? 'bg-[#1DB954]/20 text-[#1DB954]'
                    : 'bg-white/10 text-[#b3b3b3]'
                }`}
              >
                {user?.role}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Log out"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </>
        ) : (
          <>
            <Link
              to="/signup"
              className="rounded-full px-4 py-2 text-sm font-bold text-[#b3b3b3] transition hover:scale-105 hover:text-white"
            >
              Sign up
            </Link>
            <Link
              to="/login"
              className="rounded-full bg-white px-6 py-2 text-sm font-bold text-black transition hover:scale-105 hover:bg-neutral-200"
            >
              Log in
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
