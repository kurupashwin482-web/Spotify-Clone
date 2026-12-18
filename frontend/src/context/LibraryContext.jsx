import { createContext, useCallback, useEffect, useState } from 'react';
import useAuth from '../hooks/useAuth';
import * as albumService from '../services/albumService';
import * as playlistService from '../services/playlistService';

export const LibraryContext = createContext(null);

export function LibraryProvider({ children }) {
  const { isAuthenticated, isArtist, isAuthLoading } = useAuth();
  const [myPlaylists, setMyPlaylists] = useState([]);
  const [myAlbums, setMyAlbums] = useState([]);
  const [publicPlaylists, setPublicPlaylists] = useState([]);
  const [publicAlbums, setPublicAlbums] = useState([]);
  const [isLibraryLoading, setIsLibraryLoading] = useState(false);
  const [catalogVersion, setCatalogVersion] = useState(0);

  const notifyCatalogUpdated = useCallback(() => {
    setCatalogVersion((v) => v + 1);
  }, []);

  const refreshLibrary = useCallback(async () => {
    setIsLibraryLoading(true);
    try {
      const requests = [
        playlistService.getAllPlaylists(),
        albumService.getAllAlbums(),
      ];

      if (isAuthenticated) {
        requests.push(playlistService.getMyPlaylists());
        if (isArtist) {
          requests.push(albumService.getMyAlbums());
        }
      }

      const results = await Promise.allSettled(requests);

      if (results[0]?.status === 'fulfilled') {
        setPublicPlaylists(results[0].value?.playlists || []);
      }
      if (results[1]?.status === 'fulfilled') {
        setPublicAlbums(results[1].value?.albums || []);
      }
      if (isAuthenticated && results[2]?.status === 'fulfilled') {
        setMyPlaylists(results[2].value?.playlists || []);
      } else if (!isAuthenticated) {
        setMyPlaylists([]);
      }
      if (isAuthenticated && isArtist && results[3]?.status === 'fulfilled') {
        setMyAlbums(results[3].value?.albums || []);
      } else if (!isAuthenticated || !isArtist) {
        setMyAlbums([]);
      }
    } finally {
      setIsLibraryLoading(false);
    }
  }, [isAuthenticated, isArtist]);

  useEffect(() => {
    if (!isAuthLoading) {
      refreshLibrary();
    }
  }, [isAuthLoading, refreshLibrary]);

  return (
    <LibraryContext.Provider
      value={{
        myPlaylists,
        myAlbums,
        publicPlaylists,
        publicAlbums,
        isLibraryLoading,
        catalogVersion,
        refreshLibrary,
        notifyCatalogUpdated,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}
