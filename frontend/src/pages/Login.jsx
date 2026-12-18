import { Disc3, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import { getErrorMessage } from '../utils/formatters';

export default function Login() {
  const { isAuthenticated, isAuthLoading, login } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAuthLoading && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmed = identifier.trim();
    if (!trimmed || !password) {
      setError('Please enter your email or username and password.');
      return;
    }

    const payload = trimmed.includes('@')
      ? { email: trimmed, password }
      : { username: trimmed, password };

    setIsSubmitting(true);
    try {
      await login(payload);
      showSuccess('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid login credentials.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#1f1f1f] via-[#0f0f0f] to-black px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121212] p-7 shadow-2xl sm:p-9">
        <div className="mb-7 flex flex-col items-center text-center">
          <Link to="/" className="mb-4 flex items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1DB954] text-black">
              <Disc3 className="h-6 w-6" />
            </span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Log in to Spotify Clone
          </h1>
          <p className="mt-1.5 text-sm text-[#b3b3b3]">
            Stream music, build playlists, or manage your artist catalog.
          </p>
        </div>

        {error ? (
          <div className="mb-5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
              Email or Username
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="name@example.com or username"
              autoComplete="username"
              disabled={isSubmitting}
              className="w-full rounded-lg border border-white/15 bg-[#181818] px-4 py-3 text-sm text-white placeholder-[#7c7c7c] outline-none transition focus:border-[#1DB954]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                disabled={isSubmitting}
                className="w-full rounded-lg border border-white/15 bg-[#181818] py-3 pr-11 pl-4 text-sm text-white placeholder-[#7c7c7c] outline-none transition focus:border-[#1DB954]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#b3b3b3] hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 w-full rounded-full bg-[#1DB954] py-3 text-sm font-bold text-black transition hover:scale-[1.01] hover:bg-[#1ed760] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <div className="my-6 border-t border-white/10" />

        <p className="text-center text-sm text-[#b3b3b3]">
          Don&apos;t have an account?{' '}
          <Link
            to="/signup"
            className="font-semibold text-white underline hover:text-[#1DB954]"
          >
            Sign up for Spotify Clone
          </Link>
        </p>

        <p className="mt-4 text-center">
          <Link
            to="/"
            className="text-xs font-medium text-[#7c7c7c] hover:text-white"
          >
            Continue browsing without an account
          </Link>
        </p>
      </div>
    </div>
  );
}
