import { Check, ListPlus, Plus } from 'lucide-react';
import { useState } from 'react';
import useLibrary from '../hooks/useLibrary';
import useToast from '../hooks/useToast';
import * as playlistService from '../services/playlistService';
import { getEntityId, getErrorMessage } from '../utils/formatters';
import Artwork from './Artwork';
import Modal from './Modal';

export default function AddToPlaylistModal({
  isOpen,
  onClose,
  song,
  onCreatePlaylistRequest,
}) {
  const { myPlaylists, refreshLibrary } = useLibrary();
  const { showSuccess, showError } = useToast();
  const [addingId, setAddingId] = useState(null);

  if (!song) return null;

  const handleAdd = async (playlist) => {
    setAddingId(playlist._id);
    try {
      await playlistService.addSongToPlaylist(playlist._id, song._id);
      await refreshLibrary();
      showSuccess(`Added "${song.title}" to "${playlist.title}"`);
      onClose();
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to add song to playlist.'));
    } finally {
      setAddingId(null);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add to Playlist"
      subtitle={`Choose a playlist for "${song.title}"`}
      maxWidth="max-w-md"
    >
      {myPlaylists.length === 0 ? (
        <div className="py-6 text-center">
          <ListPlus className="mx-auto mb-3 h-10 w-10 text-[#b3b3b3]" />
          <p className="text-sm text-[#b3b3b3]">
            You haven&apos;t created any playlists yet.
          </p>
          {onCreatePlaylistRequest ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onCreatePlaylistRequest();
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2 text-sm font-bold text-black transition hover:bg-[#1ed760]"
            >
              <Plus className="h-4 w-4" />
              Create Playlist
            </button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
            {myPlaylists.map((playlist) => {
              const alreadyAdded = (playlist.songs || []).some(
                (s) => getEntityId(s) === song._id
              );
              const isBusy = addingId === playlist._id;

              return (
                <button
                  key={playlist._id}
                  type="button"
                  disabled={alreadyAdded || Boolean(addingId)}
                  onClick={() => handleAdd(playlist)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg bg-[#222222] p-2.5 text-left transition hover:bg-[#2c2c2c] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded">
                      <Artwork
                        src={playlist.coverImageUrl}
                        alt={playlist.title}
                        type="playlist"
                        className="h-full w-full"
                        iconClassName="h-5 w-5"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {playlist.title}
                      </p>
                      <p className="text-xs text-[#b3b3b3]">
                        {(playlist.songs || []).length} songs
                      </p>
                    </div>
                  </div>

                  {alreadyAdded ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1DB954]/20 px-2.5 py-1 text-xs font-semibold text-[#1DB954]">
                      <Check className="h-3.5 w-3.5" />
                      Added
                    </span>
                  ) : isBusy ? (
                    <span className="text-xs text-[#b3b3b3]">Adding...</span>
                  ) : (
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                      Add
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {onCreatePlaylistRequest ? (
            <div className="border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCreatePlaylistRequest();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Plus className="h-4 w-4" />
                New Playlist
              </button>
            </div>
          ) : null}
        </div>
      )}
    </Modal>
  );
}
