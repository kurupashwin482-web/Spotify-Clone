import { Disc3, ListMusic, Mic2, Music2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import AlbumCard from '../components/AlbumCard';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import MusicCard from '../components/MusicCard';
import PlaylistCard from '../components/PlaylistCard';
import useAuth from '../hooks/useAuth';
import useLibrary from '../hooks/useLibrary';
import * as albumService from '../services/albumService';
import * as musicService from '../services/musicService';
import * as playlistService from '../services/playlistService';
import { getErrorMessage } from '../utils/formatters';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function Home() {
  const { isAuthenticated, isArtist } = useAuth();
  const { catalogVersion } = useLibrary();
  const { openAddToPlaylist, openUploadSong } = useOutletContext();

  const [songs, setSongs] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHomeData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [musicData, albumData, playlistData] = await Promise.all([
        musicService.getAllMusic(),
        albumService.getAllAlbums(),
        playlistService.getAllPlaylists(),
      ]);

      setSongs(musicData.music || []);
      setAlbums(albumData.albums || []);
      setPlaylists(playlistData.playlists || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load music catalog.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData, catalogVersion]);

  const genres = useMemo(() => {
    const unique = new Set(
      songs.map((s) => s.genre).filter((g) => typeof g === 'string' && g.trim())
    );
    return ['All', ...Array.from(unique)];
  }, [songs]);

  const recentSongs = useMemo(() => {
    return [...songs]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);
  }, [songs]);

  const filteredSongs = useMemo(() => {
    if (selectedGenre === 'All') return songs;
    return songs.filter((s) => s.genre === selectedGenre);
  }, [songs, selectedGenre]);

  if (isLoading) {
    return <LoadingSpinner label="Loading Spotify Clone..." />;
  }

  return (
    <div className="space-y-9">
      {/* Greeting & Quick CTA */}
      <section className="flex flex-col justify-between gap-4 rounded-xl bg-gradient-to-r from-[#1DB954]/20 via-[#1f1f1f] to-[#181818] p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {getGreeting()}
          </h1>
          <p className="mt-1 text-sm text-[#b3b3b3]">
            Explore available songs, albums, and community playlists.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isArtist ? (
            <button
              type="button"
              onClick={openUploadSong}
              className="inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2.5 text-sm font-bold text-black transition hover:scale-105 hover:bg-[#1ed760]"
            >
              <Mic2 className="h-4 w-4" />
              Upload Song
            </button>
          ) : !isAuthenticated ? (
            <Link
              to="/signup"
              className="rounded-full bg-[#1DB954] px-5 py-2.5 text-sm font-bold text-black transition hover:scale-105 hover:bg-[#1ed760]"
            >
              Get Started
            </Link>
          ) : (
            <Link
              to="/library"
              className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Open Library
            </Link>
          )}
        </div>
      </section>

      {error ? <ErrorMessage message={error} onRetry={fetchHomeData} /> : null}

      {/* Recently Added Songs */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Recently Added Songs
          </h2>
          <Link
            to="/search"
            className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] hover:underline"
          >
            Browse all
          </Link>
        </div>

        {recentSongs.length === 0 ? (
          <EmptyState
            icon={Music2}
            title="No songs uploaded yet"
            description="Once artists upload tracks, they will appear right here."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {recentSongs.map((song) => (
              <MusicCard
                key={song._id}
                song={song}
                queueSongs={recentSongs}
                showAddButton={isAuthenticated}
                onAddToPlaylist={openAddToPlaylist}
              />
            ))}
          </div>
        )}
      </section>

      {/* Genre-filterable Catalog */}
      {songs.length > 0 ? (
        <section>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              Available Tracks
            </h2>
            <div className="flex flex-wrap gap-2">
              {genres.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSelectedGenre(genre)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedGenre === genre
                      ? 'bg-[#1DB954] text-black'
                      : 'bg-[#242424] text-white hover:bg-[#2e2e2e]'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {filteredSongs.map((song) => (
              <MusicCard
                key={song._id}
                song={song}
                queueSongs={filteredSongs}
                showAddButton={isAuthenticated}
                onAddToPlaylist={openAddToPlaylist}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Albums */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white sm:text-2xl">Albums</h2>
          <Link
            to="/library"
            className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] hover:underline"
          >
            View in library
          </Link>
        </div>

        {albums.length === 0 ? (
          <EmptyState
            icon={Disc3}
            title="No albums available"
            description="Albums published by artists will be listed here."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {albums.map((album) => (
              <AlbumCard key={album._id} album={album} />
            ))}
          </div>
        )}
      </section>

      {/* Playlists */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Playlists
          </h2>
          <Link
            to="/library"
            className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] hover:underline"
          >
            View all
          </Link>
        </div>

        {playlists.length === 0 ? (
          <EmptyState
            icon={ListMusic}
            title="No playlists yet"
            description="Create a playlist to group your favorite songs across artists."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {playlists.map((playlist) => (
              <PlaylistCard key={playlist._id} playlist={playlist} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
