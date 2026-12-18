import { createContext, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setSessionExpiredHandler } from '../services/api';
import * as authService from '../services/authService';
import * as musicService from '../services/musicService';
import * as playlistService from '../services/playlistService';

export const AuthContext = createContext(null);

const USER_PROFILE_KEY = 'spotify_clone_user_profile';
let activeVerifyPromise = null;

function readCachedProfile() {
  try {
    const raw = localStorage.getItem(USER_PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCachedProfile(user) {
  try {
    if (user) {
      localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_PROFILE_KEY);
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

async function resolveSessionUser() {
  await authService.refreshSession();
  const cached = readCachedProfile();

  let detectedRole = cached?.role || null;
  let recoveredId = cached?.id || null;
  let recoveredUsername = cached?.username || null;

  // Only probe artist endpoint if role is unknown or cached as artist
  if (!detectedRole || detectedRole === 'artist') {
    try {
      const myMusicData = await musicService.getMyMusic({
        skipAuthRefresh: true,
      });
      detectedRole = 'artist';
      const firstSongArtist = myMusicData?.music?.[0]?.artist;
      if (firstSongArtist && typeof firstSongArtist === 'object') {
        recoveredId = recoveredId || firstSongArtist._id;
        recoveredUsername = recoveredUsername || firstSongArtist.username;
      }
    } catch (err) {
      if (err?.response?.status === 403) {
        detectedRole = 'user';
      }
    }
  }

  if (!recoveredId || !recoveredUsername) {
    try {
      const myPlaylistsData = await playlistService.getMyPlaylists();
      const firstOwner = myPlaylistsData?.playlists?.[0]?.owner;
      if (firstOwner && typeof firstOwner === 'object') {
        recoveredId = recoveredId || firstOwner._id;
        recoveredUsername = recoveredUsername || firstOwner.username;
      }
    } catch {
      // Ignore if playlists check fails
    }
  }

  const verifiedUser = {
    id: recoveredId,
    username: recoveredUsername || 'Account',
    email: cached?.email || '',
    role: detectedRole || 'user',
  };

  writeCachedProfile(verifiedUser);
  return verifiedUser;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readCachedProfile());
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const navigate = useNavigate();

  const clearAuthState = useCallback(() => {
    setUser(null);
    writeCachedProfile(null);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      clearAuthState();
      navigate('/login', { replace: true });
    });

    return () => setSessionExpiredHandler(null);
  }, [clearAuthState, navigate]);

  const verifySession = useCallback(async () => {
    setIsAuthLoading(true);
    try {
      if (!activeVerifyPromise) {
        activeVerifyPromise = resolveSessionUser().finally(() => {
          activeVerifyPromise = null;
        });
      }
      const verifiedUser = await activeVerifyPromise;
      setUser(verifiedUser);
    } catch {
      clearAuthState();
    } finally {
      setIsAuthLoading(false);
    }
  }, [clearAuthState]);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    setUser(data.user);
    writeCachedProfile(data.user);
    return data;
  }, []);

  const signup = useCallback(async (payload) => {
    const data = await authService.signup(payload);
    setUser(data.user);
    writeCachedProfile(data.user);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearAuthState();
    }
  }, [clearAuthState]);

  const value = {
    user,
    role: user?.role || null,
    isAuthenticated: Boolean(user),
    isArtist: user?.role === 'artist',
    isAuthLoading,
    login,
    signup,
    logout,
    verifySession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
