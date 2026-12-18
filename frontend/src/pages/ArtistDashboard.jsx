import { Disc3, Mic2, Music2, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import Artwork from '../components/Artwork';
import ConfirmDialog from '../components/ConfirmDialog';
import CreateAlbumModal from '../components/CreateAlbumModal';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import SongRow from '../components/SongRow';
import UploadSongModal from '../components/UploadSongModal';
import useAuth from '../hooks/useAuth';
import useLibrary from '../hooks/useLibrary';
import usePlayer from '../hooks/usePlayer';
import useToast from '../hooks/useToast';
import * as albumService from '../services/albumService';
import * as musicService from '../services/musicService';
import { getErrorMessage } from '../utils/formatters';

export default function ArtistDashboard() {
  const { user } = useAuth();
  const { currentSong, clearPlayer } = usePlayer();
  const { refreshLibrary, catalogVersion } = useLibrary();
  const { showSuccess, showError } = useToast();
  const { openAddToPlaylist } = useOutletContext();

  const [songs, setSongs] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [editingSong, setEditingSong] = useState(null);
  const [songToDelete, setSongToDelete] = useState(null);

  const [isAlbumModalOpen, setIsAlbumModalOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState(null);
  const [albumToDelete, setAlbumToDelete] = useState(null);

  const [isDeleting, setIsDeleting] = useState(false);

  const fetchArtistCatalog = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [musicData, albumData] = await Promise.all([
        musicService.getMyMusic(),
        albumService.getMyAlbums(),
      ]);
      setSongs(musicData.music || []);
      setAlbums(albumData.albums || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your artist catalog.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArtistCatalog();
  }, [fetchArtistCatalog, catalogVersion]);

  const handleDeleteSong = async () => {
    if (!songToDelete) return;
    setIsDeleting(true);
    try {
      await musicService.deleteMusic(songToDelete._id);
      if (currentSong?._id === songToDelete._id) {
        clearPlayer();
      }
      await Promise.all([fetchArtistCatalog(), refreshLibrary()]);
      showSuccess(`Deleted "${songToDelete.title}".`);
      setSongToDelete(null);
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to delete song.'));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteAlbum = async () => {
    if (!albumToDelete) return;
    setIsDeleting(true);
    try {
      await albumService.deleteAlbum(albumToDelete._id);
      await Promise.all([fetchArtistCatalog(), refreshLibrary()]);
      showSuccess(`Deleted album "${albumToDelete.title}".`);
      setAlbumToDelete(null);
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to delete album.'));
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) return <LoadingSpinner label="Loading Artist Studio..." />;

  return (
    <div className="space-y-8">
      {/* Studio Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#1DB954]/20 via-[#1f1f1f] to-[#181818] p-6 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1DB954]">
            <Mic2 className="h-4 w-4" />
            Artist Studio
          </div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            {user?.username || 'Artist'}&apos;s Releases
          </h1>
          <p className="mt-1 text-sm text-[#b3b3b3]">
            Upload new tracks, update metadata, and organize your albums.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setEditingSong(null);
              setIsUploadModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2.5 text-sm font-bold text-black transition hover:scale-105 hover:bg-[#1ed760]"
          >
            <Upload className="h-4 w-4" />
            Upload Song
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingAlbum(null);
              setIsAlbumModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white/20"
          >
            <Plus className="h-4 w-4" />
            Create Album
          </button>
        </div>
      </section>

      {error ? (
        <ErrorMessage message={error} onRetry={fetchArtistCatalog} />
      ) : null}

      {/* Uploaded Songs */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            Your Uploaded Songs ({songs.length})
          </h2>
        </div>

        {songs.length === 0 ? (
          <EmptyState
            icon={Music2}
            title="No songs uploaded yet"
            description="Upload your first track to stream it and add it to albums."
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingSong(null);
                  setIsUploadModalOpen(true);
                }}
                className="rounded-full bg-[#1DB954] px-5 py-2 text-sm font-bold text-black hover:bg-[#1ed760]"
              >
                Upload Song
              </button>
            }
          />
        ) : (
          <div className="rounded-xl bg-[#181818]/70 p-2">
            <div className="mb-1 hidden grid-cols-[36px_minmax(180px,2fr)_minmax(100px,1fr)_110px_auto] gap-3 border-b border-white/10 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#7c7c7c] md:grid">
              <span className="text-center">#</span>
              <span>Title</span>
              <span>Genre</span>
              <span>Uploaded</span>
              <span className="text-right">Manage</span>
            </div>
            {songs.map((song, idx) => (
              <SongRow
                key={song._id}
                song={song}
                index={idx}
                queueSongs={songs}
                onAddToPlaylist={openAddToPlaylist}
                onEdit={(target) => {
                  setEditingSong(target);
                  setIsUploadModalOpen(true);
                }}
                onDelete={(target) => setSongToDelete(target)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Artist Albums */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            Your Albums ({albums.length})
          </h2>
        </div>

        {albums.length === 0 ? (
          <EmptyState
            icon={Disc3}
            title="No albums created yet"
            description="Group your uploaded songs into an album release."
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingAlbum(null);
                  setIsAlbumModalOpen(true);
                }}
                className="rounded-full bg-[#1DB954] px-5 py-2 text-sm font-bold text-black hover:bg-[#1ed760]"
              >
                Create Album
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album) => (
              <div
                key={album._id}
                className="flex items-center justify-between gap-3 rounded-xl bg-[#181818] p-3.5 transition hover:bg-[#242424]"
              >
                <Link
                  to={`/albums/${album._id}`}
                  className="flex min-w-0 flex-1 items-center gap-3.5"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#242424]">
                    <Artwork
                      src={album.coverImageUrl}
                      alt={album.title}
                      type="album"
                      className="h-full w-full"
                      iconClassName="h-7 w-7"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-white hover:underline">
                      {album.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#b3b3b3]">
                      {(album.songs || []).length}{' '}
                      {(album.songs || []).length === 1 ? 'song' : 'songs'}
                    </p>
                    <span className="mt-1 inline-block text-[11px] font-semibold text-[#1DB954]">
                      Manage tracks →
                    </span>
                  </div>
                </Link>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAlbum(album);
                      setIsAlbumModalOpen(true);
                    }}
                    title="Edit album"
                    aria-label={`Edit ${album.title}`}
                    className="rounded-full p-2 text-[#b3b3b3] transition hover:bg-white/10 hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAlbumToDelete(album)}
                    title="Delete album"
                    aria-label={`Delete ${album.title}`}
                    className="rounded-full p-2 text-[#b3b3b3] transition hover:bg-red-500/15 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <UploadSongModal
        isOpen={isUploadModalOpen}
        onClose={() => {
          setIsUploadModalOpen(false);
          setEditingSong(null);
        }}
        editingSong={editingSong}
        onSuccess={() => {
          fetchArtistCatalog();
          refreshLibrary();
        }}
      />

      <CreateAlbumModal
        isOpen={isAlbumModalOpen}
        onClose={() => {
          setIsAlbumModalOpen(false);
          setEditingAlbum(null);
        }}
        editingAlbum={editingAlbum}
        onSuccess={() => {
          fetchArtistCatalog();
          refreshLibrary();
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(songToDelete)}
        onClose={() => setSongToDelete(null)}
        onConfirm={handleDeleteSong}
        title="Delete Song"
        message={`Permanently delete "${songToDelete?.title}"? This action cannot be undone.`}
        isProcessing={isDeleting}
      />

      <ConfirmDialog
        isOpen={Boolean(albumToDelete)}
        onClose={() => setAlbumToDelete(null)}
        onConfirm={handleDeleteAlbum}
        title="Delete Album"
        message={`Are you sure you want to delete "${albumToDelete?.title}"? Your uploaded songs will remain available.`}
        isProcessing={isDeleting}
      />
    </div>
  );
}
