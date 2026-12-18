import { Disc3, Eye, EyeOff, Headphones, Mic2 } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import { getErrorMessage } from '../utils/formatters';

export default function Signup() {
  const { isAuthenticated, isAuthLoading, signup } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAuthLoading && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !email.trim() || !password) {
      setError('Username, email, and password are required.');
      return;
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      await signup({
        username: username.trim(),
        email: email.trim(),
        password,
        role,
      });
      showSuccess('Account created successfully!');
      navigate(role === 'artist' ? '/artist/studio' : '/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create account.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#1f1f1f] via-[#0f0f0f] to-black px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121212] p-7 shadow-2xl sm:p-9">
        <div className="mb-6 flex flex-col items-center text-center">
          <Link to="/" className="mb-4 flex items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1DB954] text-black">
              <Disc3 className="h-6 w-6" />
            </span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Sign up to start listening
          </h1>
          <p className="mt-1.5 text-sm text-[#b3b3b3]">
            Create a Listener or Artist account on Spotify Clone.
          </p>
        </div>

        {error ? (
          <div className="mb-5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Role selector */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
              Account Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('user')}
                disabled={isSubmitting}
                className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                  role === 'user'
                    ? 'border-[#1DB954] bg-[#1DB954]/10'
                    : 'border-white/10 bg-[#181818] hover:border-white/25'
                }`}
              >
                <Headphones
                  className={`mb-2 h-5 w-5 ${
                    role === 'user' ? 'text-[#1DB954]' : 'text-[#b3b3b3]'
                  }`}
                />
                <span className="text-sm font-bold text-white">Listener</span>
                <span className="mt-0.5 text-[11px] text-[#b3b3b3]">
                  Stream songs &amp; create playlists
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRole('artist')}
                disabled={isSubmitting}
                className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                  role === 'artist'
                    ? 'border-[#1DB954] bg-[#1DB954]/10'
                    : 'border-white/10 bg-[#181818] hover:border-white/25'
                }`}
              >
                <Mic2
                  className={`mb-2 h-5 w-5 ${
                    role === 'artist' ? 'text-[#1DB954]' : 'text-[#b3b3b3]'
                  }`}
                />
                <span className="text-sm font-bold text-white">Artist</span>
                <span className="mt-0.5 text-[11px] text-[#b3b3b3]">
                  Upload music &amp; publish albums
                </span>
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Choose a username"
              autoComplete="username"
              disabled={isSubmitting}
              className="w-full rounded-lg border border-white/15 bg-[#181818] px-4 py-3 text-sm text-white placeholder-[#7c7c7c] outline-none transition focus:border-[#1DB954]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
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
                placeholder="At least 8 characters"
                autoComplete="new-password"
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
            {isSubmitting ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <div className="my-6 border-t border-white/10" />

        <p className="text-center text-sm text-[#b3b3b3]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-white underline hover:text-[#1DB954]"
          >
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
}
