import {
  Check,
  ListMusic,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import Artwork from '../components/Artwork';
import ConfirmDialog from '../components/ConfirmDialog';
import CreatePlaylistModal from '../components/CreatePlaylistModal';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';
import SongRow from '../components/SongRow';
import useAuth from '../hooks/useAuth';
import useLibrary from '../hooks/useLibrary';
import usePlayer from '../hooks/usePlayer';
import useToast from '../hooks/useToast';
import * as musicService from '../services/musicService';
import * as playlistService from '../services/playlistService';
import {
  formatDate,
  getArtistName,
  getEntityId,
  getErrorMessage,
  getOwnerName,
  isResourceOwner,
} from '../utils/formatters';

export default function PlaylistDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { currentSong, isPlaying, playSong } = usePlayer();
  const { myPlaylists, refreshLibrary } = useLibrary();
  const { showSuccess, showError } = useToast();
  const { openAddToPlaylist } = useOutletContext();

  const [playlist, setPlaylist] = useState(null);
  const [allSongs, setAllSongs] = useState([]);
  const [songQuery, setSongQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isAddSongsOpen, setIsAddSongsOpen] = useState(false);
  const [songToRemove, setSongToRemove] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [addingSongId, setAddingSongId] = useState(null);

  const fetchPlaylist = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await playlistService.getPlaylistById(id);
      setPlaylist(data.playlist);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load playlist.'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPlaylist();
  }, [fetchPlaylist]);

  const isOwner = Boolean(
    playlist &&
      isAuthenticated &&
      (isResourceOwner(playlist.owner, user) ||
        myPlaylists.some((p) => p._id === playlist._id))
  );

  const openAddSongsModal = async () => {
    setSongQuery('');
    setIsAddSongsOpen(true);
    try {
      const data = await musicService.getAllMusic();
      setAllSongs(data.music || []);
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to load available songs.'));
    }
  };

  const playlistSongIds = useMemo(
    () => new Set((playlist?.songs || []).map((s) => getEntityId(s))),
    [playlist]
  );

  const filteredAvailableSongs = useMemo(() => {
    const q = songQuery.trim().toLowerCase();
    if (!q) return allSongs;
    return allSongs.filter((song) => {
      const title = (song.title || '').toLowerCase();
      const genre = (song.genre || '').toLowerCase();
      const artist = getArtistName(song.artist, '').toLowerCase();
      return title.includes(q) || genre.includes(q) || artist.includes(q);
    });
  }, [allSongs, songQuery]);

  const handleAddSong = async (song) => {
    setAddingSongId(song._id);
    try {
      await playlistService.addSongToPlaylist(playlist._id, song._id);
      await Promise.all([fetchPlaylist(), refreshLibrary()]);
      showSuccess(`Added "${song.title}" to playlist.`);
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to add song to playlist.'));
    } finally {
      setAddingSongId(null);
    }
  };

  const handleRemoveSong = async () => {
    if (!songToRemove) return;
    setIsProcessing(true);
    try {
      await playlistService.removeSongFromPlaylist(
        playlist._id,
        songToRemove._id
      );
      await Promise.all([fetchPlaylist(), refreshLibrary()]);
      showSuccess(`Removed "${songToRemove.title}" from playlist.`);
      setSongToRemove(null);
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to remove song from playlist.'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeletePlaylist = async () => {
    setIsProcessing(true);
    try {
      await playlistService.deletePlaylist(playlist._id);
      await refreshLibrary();
      showSuccess('Playlist deleted successfully.');
      navigate('/library', { replace: true });
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to delete playlist.'));
    } finally {
      setIsProcessing(false);
      setIsDeleteOpen(false);
    }
  };

  if (isLoading) return <LoadingSpinner label="Loading playlist..." />;

  if (error || !playlist) {
    return (
      <div className="py-8">
        <ErrorMessage
          message={error || 'Playlist not found.'}
          onRetry={fetchPlaylist}
        />
      </div>
    );
  }

  const songs = playlist.songs || [];
  const isPlaylistActive = songs.some((s) => s._id === currentSong?._id);
  const isPlaylistPlaying = isPlaylistActive && isPlaying;

  return (
    <div className="space-y-6">
      {/* Playlist Header */}
      <div className="flex flex-col gap-6 rounded-2xl bg-gradient-to-b from-[#1DB954]/20 via-[#1f1f1f] to-[#181818] p-6 sm:flex-row sm:items-end">
        <div className="h-44 w-44 shrink-0 overflow-hidden rounded-xl bg-[#242424] shadow-2xl sm:h-52 sm:w-52">
          <Artwork
            src={playlist.coverImageUrl}
            alt={playlist.title}
            type="playlist"
            className="h-full w-full"
            iconClassName="h-16 w-16"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-white/80">
            Playlist
          </span>
          <h1 className="break-words text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            {playlist.title}
          </h1>
          {playlist.description ? (
            <p className="text-sm text-[#b3b3b3]">{playlist.description}</p>
          ) : null}
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#b3b3b3]">
            <span className="font-bold text-white">
              {getOwnerName(playlist.owner)}
            </span>
            <span>•</span>
            <span>
              {songs.length} {songs.length === 1 ? 'song' : 'songs'}
            </span>
            {playlist.createdAt ? (
              <>
                <span>•</span>
                <span>{formatDate(playlist.createdAt)}</span>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={songs.length === 0}
          onClick={() => playSong(songs[0], songs)}
          className="inline-flex items-center gap-2.5 rounded-full bg-[#1DB954] px-7 py-3 text-sm font-bold text-black shadow-lg transition hover:scale-105 hover:bg-[#1ed760] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPlaylistPlaying ? (
            <>
              <Pause className="h-5 w-5 fill-current" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-5 w-5 fill-current" />
              Play Playlist
            </>
          )}
        </button>

        {isOwner ? (
          <>
            <button
              type="button"
              onClick={openAddSongsModal}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              <Plus className="h-4 w-4" />
              Add Songs
            </button>
            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              <Pencil className="h-4 w-4" />
              Edit Playlist
            </button>
            <button
              type="button"
              onClick={() => setIsDeleteOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
            >
              <Trash2 className="h-4 w-4" />
              Delete Playlist
            </button>
          </>
        ) : null}
      </div>

      {/* Song list */}
      {songs.length === 0 ? (
        <EmptyState
          icon={ListMusic}
          title="This playlist is empty"
          description={
            isOwner
              ? 'Add songs from any artist to start building this playlist.'
              : 'No songs have been added to this playlist yet.'
          }
          action={
            isOwner ? (
              <button
                type="button"
                onClick={openAddSongsModal}
                className="rounded-full bg-[#1DB954] px-5 py-2 text-sm font-bold text-black hover:bg-[#1ed760]"
              >
                Find Songs to Add
              </button>
            ) : null
          }
        />
      ) : (
        <div className="rounded-xl bg-[#181818]/60 p-2">
          <div className="mb-1 hidden grid-cols-[36px_minmax(180px,2fr)_minmax(100px,1fr)_110px_auto] gap-3 border-b border-white/10 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#7c7c7c] md:grid">
            <span className="text-center">#</span>
            <span>Title</span>
            <span>Genre</span>
            <span>Added</span>
            <span className="text-right">Actions</span>
          </div>
          {songs.map((song, idx) => (
            <SongRow
              key={song._id}
              song={song}
              index={idx}
              queueSongs={songs}
              onAddToPlaylist={isAuthenticated ? openAddToPlaylist : undefined}
              onRemove={isOwner ? (target) => setSongToRemove(target) : undefined}
              removeLabel="Remove from playlist"
            />
          ))}
        </div>
      )}

      {/* Owner: Add songs modal */}
      <Modal
        isOpen={isAddSongsOpen}
        onClose={() => setIsAddSongsOpen(false)}
        title="Add Songs to Playlist"
        subtitle="Select songs from any artist to add to this playlist."
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <SearchBar
            value={songQuery}
            onChange={setSongQuery}
            placeholder="Filter songs by title, artist, or genre..."
          />

          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {filteredAvailableSongs.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#b3b3b3]">
                No matching songs found.
              </p>
            ) : (
              filteredAvailableSongs.map((song) => {
                const inPlaylist = playlistSongIds.has(song._id);
                const busy = addingSongId === song._id;

                return (
                  <div
                    key={song._id}
                    className="flex items-center justify-between gap-3 rounded-lg bg-[#242424] p-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded">
                        <Artwork
                          src={song.coverImageUrl}
                          alt={song.title}
                          type="music"
                          className="h-full w-full"
                          iconClassName="h-5 w-5"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {song.title}
                        </p>
                        <p className="truncate text-xs text-[#b3b3b3]">
                          {getArtistName(song.artist)} • {song.genre}
                        </p>
                      </div>
                    </div>

                    {inPlaylist ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1DB954]/20 px-3 py-1 text-xs font-semibold text-[#1DB954]">
                        <Check className="h-3.5 w-3.5" />
                        Added
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={Boolean(addingSongId)}
                        onClick={() => handleAddSong(song)}
                        className="shrink-0 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-black transition hover:bg-[#1DB954] disabled:opacity-50"
                      >
                        {busy ? 'Adding...' : 'Add'}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </Modal>

      <CreatePlaylistModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        editingPlaylist={playlist}
        onSuccess={() => fetchPlaylist()}
      />

      <ConfirmDialog
        isOpen={Boolean(songToRemove)}
        onClose={() => setSongToRemove(null)}
        onConfirm={handleRemoveSong}
        title="Remove Song"
        message={`Remove "${songToRemove?.title}" from "${playlist.title}"?`}
        confirmLabel="Remove"
        isProcessing={isProcessing}
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeletePlaylist}
        title="Delete Playlist"
        message={`Are you sure you want to delete "${playlist.title}"?`}
        isProcessing={isProcessing}
      />
    </div>
  );
}
