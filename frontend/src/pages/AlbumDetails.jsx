import { Check, Disc3, Pause, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import Artwork from '../components/Artwork';
import ConfirmDialog from '../components/ConfirmDialog';
import CreateAlbumModal from '../components/CreateAlbumModal';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import SongRow from '../components/SongRow';
import useAuth from '../hooks/useAuth';
import useLibrary from '../hooks/useLibrary';
import usePlayer from '../hooks/usePlayer';
import useToast from '../hooks/useToast';
import * as albumService from '../services/albumService';
import * as musicService from '../services/musicService';
import {
  formatDate,
  getArtistName,
  getEntityId,
  getErrorMessage,
  isResourceOwner,
} from '../utils/formatters';

export default function AlbumDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isArtist } = useAuth();
  const { currentSong, isPlaying, playSong } = usePlayer();
  const { myAlbums, refreshLibrary } = useLibrary();
  const { showSuccess, showError } = useToast();
  const { openAddToPlaylist } = useOutletContext();

  const [album, setAlbum] = useState(null);
  const [mySongs, setMySongs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isAddSongsOpen, setIsAddSongsOpen] = useState(false);
  const [songToRemove, setSongToRemove] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [addingSongId, setAddingSongId] = useState(null);

  const fetchAlbum = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await albumService.getAlbumById(id);
      setAlbum(data.album);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load album.'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAlbum();
  }, [fetchAlbum]);

  const isOwner = Boolean(
    album &&
      isArtist &&
      (isResourceOwner(album.artist, user) ||
        myAlbums.some((a) => a._id === album._id))
  );

  const openAddSongsModal = async () => {
    setIsAddSongsOpen(true);
    try {
      const data = await musicService.getMyMusic();
      setMySongs(data.music || []);
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to load your uploaded songs.'));
    }
  };

  const albumSongIds = useMemo(
    () => new Set((album?.songs || []).map((s) => getEntityId(s))),
    [album]
  );

  const handleAddSong = async (song) => {
    setAddingSongId(song._id);
    try {
      await albumService.addSongToAlbum(album._id, song._id);
      await Promise.all([fetchAlbum(), refreshLibrary()]);
      showSuccess(`Added "${song.title}" to album.`);
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to add song to album.'));
    } finally {
      setAddingSongId(null);
    }
  };

  const handleRemoveSong = async () => {
    if (!songToRemove) return;
    setIsProcessing(true);
    try {
      await albumService.removeSongFromAlbum(album._id, songToRemove._id);
      await Promise.all([fetchAlbum(), refreshLibrary()]);
      showSuccess(`Removed "${songToRemove.title}" from album.`);
      setSongToRemove(null);
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to remove song from album.'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteAlbum = async () => {
    setIsProcessing(true);
    try {
      await albumService.deleteAlbum(album._id);
      await refreshLibrary();
      showSuccess('Album deleted successfully.');
      navigate('/library', { replace: true });
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to delete album.'));
    } finally {
      setIsProcessing(false);
      setIsDeleteOpen(false);
    }
  };

  if (isLoading) return <LoadingSpinner label="Loading album..." />;

  if (error || !album) {
    return (
      <div className="py-8">
        <ErrorMessage
          message={error || 'Album not found.'}
          onRetry={fetchAlbum}
        />
      </div>
    );
  }

  const songs = album.songs || [];
  const isAlbumActive = songs.some((s) => s._id === currentSong?._id);
  const isAlbumPlaying = isAlbumActive && isPlaying;

  return (
    <div className="space-y-6">
      {/* Album Header */}
      <div className="flex flex-col gap-6 rounded-2xl bg-gradient-to-b from-[#2f2f2f]/80 via-[#1f1f1f] to-[#181818] p-6 sm:flex-row sm:items-end">
        <div className="h-44 w-44 shrink-0 overflow-hidden rounded-xl bg-[#242424] shadow-2xl sm:h-52 sm:w-52">
          <Artwork
            src={album.coverImageUrl}
            alt={album.title}
            type="album"
            className="h-full w-full"
            iconClassName="h-16 w-16"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-white/80">
            Album
          </span>
          <h1 className="break-words text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            {album.title}
          </h1>
          {album.description ? (
            <p className="text-sm text-[#b3b3b3]">{album.description}</p>
          ) : null}
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#b3b3b3]">
            <span className="font-bold text-white">
              {getArtistName(album.artist)}
            </span>
            <span>•</span>
            <span>
              {songs.length} {songs.length === 1 ? 'song' : 'songs'}
            </span>
            {album.createdAt ? (
              <>
                <span>•</span>
                <span>{formatDate(album.createdAt)}</span>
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
          {isAlbumPlaying ? (
            <>
              <Pause className="h-5 w-5 fill-current" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-5 w-5 fill-current" />
              Play Album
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
              Add Your Songs
            </button>
            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              <Pencil className="h-4 w-4" />
              Edit Album
            </button>
            <button
              type="button"
              onClick={() => setIsDeleteOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
            >
              <Trash2 className="h-4 w-4" />
              Delete Album
            </button>
          </>
        ) : null}
      </div>

      {/* Song list */}
      {songs.length === 0 ? (
        <EmptyState
          icon={Disc3}
          title="This album has no songs yet"
          description={
            isOwner
              ? 'Add songs that you have uploaded to build this album.'
              : 'The artist has not added tracks to this album yet.'
          }
          action={
            isOwner ? (
              <button
                type="button"
                onClick={openAddSongsModal}
                className="rounded-full bg-[#1DB954] px-5 py-2 text-sm font-bold text-black hover:bg-[#1ed760]"
              >
                Add Songs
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
              removeLabel="Remove from album"
            />
          ))}
        </div>
      )}

      {/* Owner: Add own songs modal */}
      <Modal
        isOpen={isAddSongsOpen}
        onClose={() => setIsAddSongsOpen(false)}
        title="Add Songs to Album"
        subtitle="Only songs uploaded by you can be added to your album."
        maxWidth="max-w-lg"
      >
        {mySongs.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#b3b3b3]">
            You haven&apos;t uploaded any songs yet. Upload songs from the
            Artist Studio first.
          </p>
        ) : (
          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {mySongs.map((song) => {
              const inAlbum = albumSongIds.has(song._id);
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
                        {song.genre}
                      </p>
                    </div>
                  </div>

                  {inAlbum ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1DB954]/20 px-3 py-1 text-xs font-semibold text-[#1DB954]">
                      <Check className="h-3.5 w-3.5" />
                      In Album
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
            })}
          </div>
        )}
      </Modal>

      <CreateAlbumModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        editingAlbum={album}
        onSuccess={() => fetchAlbum()}
      />

      <ConfirmDialog
        isOpen={Boolean(songToRemove)}
        onClose={() => setSongToRemove(null)}
        onConfirm={handleRemoveSong}
        title="Remove Song from Album"
        message={`Remove "${songToRemove?.title}" from "${album.title}"? The song itself will not be deleted.`}
        confirmLabel="Remove"
        isProcessing={isProcessing}
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteAlbum}
        title="Delete Album"
        message={`Are you sure you want to delete "${album.title}"? Songs inside the album will remain in your catalog.`}
        isProcessing={isProcessing}
      />
    </div>
  );
}
