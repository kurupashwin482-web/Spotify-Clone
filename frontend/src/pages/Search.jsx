import { Search as SearchIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import AlbumCard from '../components/AlbumCard';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import PlaylistCard from '../components/PlaylistCard';
import SearchBar from '../components/SearchBar';
import SongRow from '../components/SongRow';
import useAuth from '../hooks/useAuth';
import useLibrary from '../hooks/useLibrary';
import * as albumService from '../services/albumService';
import * as musicService from '../services/musicService';
import * as playlistService from '../services/playlistService';
import { getArtistName, getErrorMessage, getOwnerName } from '../utils/formatters';

const GENRE_COLORS = [
  'from-emerald-600 to-emerald-900',
  'from-indigo-600 to-indigo-900',
  'from-rose-600 to-rose-900',
  'from-amber-600 to-amber-900',
  'from-purple-600 to-purple-900',
  'from-cyan-600 to-cyan-900',
  'from-pink-600 to-pink-900',
  'from-teal-600 to-teal-900',
];

export default function Search() {
  const { isAuthenticated } = useAuth();
  const { catalogVersion } = useLibrary();
  const { openAddToPlaylist } = useOutletContext();

  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [songs, setSongs] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCatalog = useCallback(async () => {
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
      setError(getErrorMessage(err, 'Failed to load catalog for search.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog, catalogVersion]);

  const genres = useMemo(() => {
    const unique = new Set(
      songs.map((s) => s.genre).filter((g) => typeof g === 'string' && g.trim())
    );
    return Array.from(unique);
  }, [songs]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredSongs = useMemo(() => {
    return songs.filter((song) => {
      const matchesGenre =
        selectedGenre === 'All' || song.genre === selectedGenre;
      if (!matchesGenre) return false;
      if (!normalizedQuery) return true;

      const title = (song.title || '').toLowerCase();
      const genre = (song.genre || '').toLowerCase();
      const description = (song.description || '').toLowerCase();
      const artist = getArtistName(song.artist, '').toLowerCase();
      return (
        title.includes(normalizedQuery) ||
        genre.includes(normalizedQuery) ||
        description.includes(normalizedQuery) ||
        artist.includes(normalizedQuery)
      );
    });
  }, [songs, selectedGenre, normalizedQuery]);

  const filteredAlbums = useMemo(() => {
    if (!normalizedQuery) return [];
    return albums.filter((album) => {
      const title = (album.title || '').toLowerCase();
      const desc = (album.description || '').toLowerCase();
      const artist = getArtistName(album.artist, '').toLowerCase();
      return (
        title.includes(normalizedQuery) ||
        desc.includes(normalizedQuery) ||
        artist.includes(normalizedQuery)
      );
    });
  }, [albums, normalizedQuery]);

  const filteredPlaylists = useMemo(() => {
    if (!normalizedQuery) return [];
    return playlists.filter((playlist) => {
      const title = (playlist.title || '').toLowerCase();
      const desc = (playlist.description || '').toLowerCase();
      const owner = getOwnerName(playlist.owner, '').toLowerCase();
      return (
        title.includes(normalizedQuery) ||
        desc.includes(normalizedQuery) ||
        owner.includes(normalizedQuery)
      );
    });
  }, [playlists, normalizedQuery]);

  const isSearching = Boolean(normalizedQuery) || selectedGenre !== 'All';

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
          Search
        </h1>
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search songs by title, artist, or genre..."
          autoFocus
        />

        {genres.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedGenre('All')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedGenre === 'All'
                  ? 'bg-[#1DB954] text-black'
                  : 'bg-[#242424] text-white hover:bg-[#2e2e2e]'
              }`}
            >
              All Genres
            </button>
            {genres.map((genre) => (
              <button
                key={genre}
                type="button"
                onClick={() =>
                  setSelectedGenre((prev) => (prev === genre ? 'All' : genre))
                }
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
        ) : null}
      </div>

      {error ? <ErrorMessage message={error} onRetry={fetchCatalog} /> : null}

      {isLoading ? (
        <LoadingSpinner label="Searching catalog..." />
      ) : !isSearching ? (
        <div className="space-y-6">
          <section>
            <h2 className="mb-4 text-lg font-bold text-white">
              Browse by Genre
            </h2>
            {genres.length === 0 ? (
              <EmptyState
                icon={SearchIcon}
                title="Catalog is empty"
                description="No songs have been uploaded yet."
              />
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {genres.map((genre, idx) => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => setSelectedGenre(genre)}
                    className={`flex h-28 items-end rounded-xl bg-gradient-to-br p-4 text-left transition hover:scale-[1.02] ${
                      GENRE_COLORS[idx % GENRE_COLORS.length]
                    }`}
                  >
                    <span className="text-lg font-extrabold text-white">
                      {genre}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Songs results */}
          <section>
            <h2 className="mb-3 text-lg font-bold text-white">
              Songs ({filteredSongs.length})
            </h2>
            {filteredSongs.length === 0 ? (
              <EmptyState
                icon={SearchIcon}
                title="No matching songs found"
                description="Try a different keyword or clear the genre filter."
              />
            ) : (
              <div className="rounded-xl bg-[#181818]/60 p-2">
                {filteredSongs.map((song, idx) => (
                  <SongRow
                    key={song._id}
                    song={song}
                    index={idx}
                    queueSongs={filteredSongs}
                    onAddToPlaylist={
                      isAuthenticated ? openAddToPlaylist : undefined
                    }
                  />
                ))}
              </div>
            )}
          </section>

          {/* Albums results */}
          {filteredAlbums.length > 0 ? (
            <section>
              <h2 className="mb-3 text-lg font-bold text-white">
                Albums ({filteredAlbums.length})
              </h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                {filteredAlbums.map((album) => (
                  <AlbumCard key={album._id} album={album} />
                ))}
              </div>
            </section>
          ) : null}

          {/* Playlists results */}
          {filteredPlaylists.length > 0 ? (
            <section>
              <h2 className="mb-3 text-lg font-bold text-white">
                Playlists ({filteredPlaylists.length})
              </h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                {filteredPlaylists.map((playlist) => (
                  <PlaylistCard key={playlist._id} playlist={playlist} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
