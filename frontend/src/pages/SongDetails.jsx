import {
  Calendar,
  Disc3,
  ListPlus,
  Pause,
  Pencil,
  Play,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import Artwork from '../components/Artwork';
import ConfirmDialog from '../components/ConfirmDialog';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import UploadSongModal from '../components/UploadSongModal';
import useAuth from '../hooks/useAuth';
import usePlayer from '../hooks/usePlayer';
import useToast from '../hooks/useToast';
import * as musicService from '../services/musicService';
import {
  formatDate,
  getArtistName,
  getErrorMessage,
  isResourceOwner,
} from '../utils/formatters';

export default function SongDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isArtist } = useAuth();
  const { currentSong, isPlaying, playSong, clearPlayer } = usePlayer();
  const { showSuccess, showError } = useToast();
  const { openAddToPlaylist } = useOutletContext();

  const [song, setSong] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchSong = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await musicService.getMusicById(id);
      setSong(data.music);
    } catch (err) {
      setError(getErrorMessage(err, 'Song could not be loaded.'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchSong();
  }, [fetchSong]);

  if (isLoading) return <LoadingSpinner label="Loading track..." />;

  if (error || !song) {
    return (
      <div className="py-8">
        <ErrorMessage
          message={error || 'Song not found.'}
          onRetry={fetchSong}
        />
      </div>
    );
  }

  const isCurrent = currentSong?._id === song._id;
  const isThisPlaying = isCurrent && isPlaying;
  const isOwner = isArtist && isResourceOwner(song.artist, user);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await musicService.deleteMusic(song._id);
      if (isCurrent) {
        clearPlayer();
      }
      showSuccess('Song deleted successfully.');
      navigate('/artist/studio', { replace: true });
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to delete song.'));
    } finally {
      setIsDeleting(false);
      setIsDeleteOpen(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header banner */}
      <div className="flex flex-col gap-6 rounded-2xl bg-gradient-to-b from-[#1DB954]/20 via-[#1f1f1f] to-[#181818] p-6 sm:flex-row sm:items-end">
        <div className="h-48 w-48 shrink-0 overflow-hidden rounded-xl bg-[#242424] shadow-2xl sm:h-56 sm:w-56">
          <Artwork
            src={song.coverImageUrl}
            alt={song.title}
            type="music"
            className="h-full w-full"
            iconClassName="h-16 w-16"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-white/80">
            Song
          </span>
          <h1 className="break-words text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            {song.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-sm text-[#b3b3b3]">
            <span className="font-bold text-white">
              {getArtistName(song.artist)}
            </span>
            {song.genre ? (
              <>
                <span>•</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-0.5 text-xs font-semibold text-white">
                  <Disc3 className="h-3.5 w-3.5 text-[#1DB954]" />
                  {song.genre}
                </span>
              </>
            ) : null}
            {song.createdAt ? (
              <>
                <span>•</span>
                <span className="inline-flex items-center gap-1.5 text-xs">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(song.createdAt)}
                </span>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => playSong(song, [song])}
          className="inline-flex items-center gap-2.5 rounded-full bg-[#1DB954] px-7 py-3 text-sm font-bold text-black shadow-lg transition hover:scale-105 hover:bg-[#1ed760]"
        >
          {isThisPlaying ? (
            <>
              <Pause className="h-5 w-5 fill-current" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-5 w-5 fill-current" />
              Play
            </>
          )}
        </button>

        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => openAddToPlaylist(song)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
          >
            <ListPlus className="h-4 w-4" />
            Add to Playlist
          </button>
        ) : null}

        {isOwner ? (
          <>
            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              <Pencil className="h-4 w-4" />
              Edit Song
            </button>
            <button
              type="button"
              onClick={() => setIsDeleteOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </>
        ) : null}
      </div>

      {/* Description */}
      <section className="rounded-xl border border-white/5 bg-[#181818] p-6">
        <h2 className="mb-2 text-base font-bold text-white">About this track</h2>
        <p className="text-sm leading-relaxed text-[#b3b3b3]">
          {song.description?.trim()
            ? song.description
            : 'No description provided by the artist.'}
        </p>
      </section>

      <UploadSongModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        editingSong={song}
        onSuccess={() => fetchSong()}
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Song"
        message={`Are you sure you want to permanently delete "${song.title}"? This removes the audio and cover image from storage.`}
        isProcessing={isDeleting}
      />
    </div>
  );
}
