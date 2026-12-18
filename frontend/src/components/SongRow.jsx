import { Pause, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import usePlayer from '../hooks/usePlayer';
import { formatDate, getArtistName } from '../utils/formatters';
import Artwork from './Artwork';

export default function SongRow({
  song,
  index,
  queueSongs,
  onAddToPlaylist,
  onRemove,
  removeLabel = 'Remove',
  onEdit,
  onDelete,
  showDate = true,
}) {
  const { currentSong, isPlaying, playSong } = usePlayer();
  const isCurrent = currentSong?._id === song._id;
  const isThisPlaying = isCurrent && isPlaying;

  return (
    <div
      onDoubleClick={() => playSong(song, queueSongs || [song])}
      className={`group grid grid-cols-[32px_1fr_auto] items-center gap-3 rounded-md px-3 py-2 text-sm transition hover:bg-white/10 sm:grid-cols-[36px_minmax(180px,2fr)_minmax(100px,1fr)_auto] ${
        showDate ? 'md:grid-cols-[36px_minmax(180px,2fr)_minmax(100px,1fr)_110px_auto]' : ''
      }`}
    >
      {/* Index / Play toggle */}
      <div className="flex items-center justify-center">
        <button
          type="button"
          onClick={() => playSong(song, queueSongs || [song])}
          aria-label={isThisPlaying ? `Pause ${song.title}` : `Play ${song.title}`}
          className="flex h-7 w-7 items-center justify-center rounded-full text-[#b3b3b3] hover:text-white"
        >
          <span
            className={`text-xs font-medium group-hover:hidden ${
              isCurrent ? 'text-[#1DB954]' : 'text-[#b3b3b3]'
            }`}
          >
            {isThisPlaying ? '▶' : index + 1}
          </span>
          <span className="hidden group-hover:inline-flex">
            {isThisPlaying ? (
              <Pause className="h-4 w-4 fill-current text-[#1DB954]" />
            ) : (
              <Play className="h-4 w-4 fill-current text-white" />
            )}
          </span>
        </button>
      </div>

      {/* Artwork + Title + Artist */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="h-10 w-10 shrink-0 overflow-hidden rounded bg-[#242424]">
          <Artwork
            src={song.coverImageUrl}
            alt={song.title}
            type="music"
            className="h-full w-full"
            iconClassName="h-5 w-5"
          />
        </div>
        <div className="min-w-0">
          <Link
            to={`/songs/${song._id}`}
            className={`block truncate font-medium hover:underline ${
              isCurrent ? 'text-[#1DB954]' : 'text-white'
            }`}
          >
            {song.title}
          </Link>
          <p className="truncate text-xs text-[#b3b3b3]">
            {getArtistName(song.artist)}
          </p>
        </div>
      </div>

      {/* Genre */}
      <div className="hidden min-w-0 sm:block">
        <span className="inline-block truncate rounded-full bg-white/8 px-2.5 py-0.5 text-xs text-[#b3b3b3]">
          {song.genre || 'Unknown'}
        </span>
      </div>

      {/* Date */}
      {showDate ? (
        <div className="hidden text-xs text-[#b3b3b3] md:block">
          {formatDate(song.createdAt)}
        </div>
      ) : null}

      {/* Actions */}
      <div className="flex items-center justify-end gap-1">
        {onAddToPlaylist ? (
          <button
            type="button"
            onClick={() => onAddToPlaylist(song)}
            title="Add to playlist"
            aria-label={`Add ${song.title} to playlist`}
            className="rounded-full p-1.5 text-[#b3b3b3] transition hover:bg-white/10 hover:text-white"
          >
            <Plus className="h-4 w-4" />
          </button>
        ) : null}

        {onEdit ? (
          <button
            type="button"
            onClick={() => onEdit(song)}
            title="Edit song"
            aria-label={`Edit ${song.title}`}
            className="rounded-full p-1.5 text-[#b3b3b3] transition hover:bg-white/10 hover:text-white"
          >
            <Pencil className="h-4 w-4" />
          </button>
        ) : null}

        {onRemove ? (
          <button
            type="button"
            onClick={() => onRemove(song)}
            title={removeLabel}
            aria-label={`${removeLabel} ${song.title}`}
            className="rounded-full p-1.5 text-[#b3b3b3] transition hover:bg-red-500/15 hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ) : null}

        {onDelete ? (
          <button
            type="button"
            onClick={() => onDelete(song)}
            title="Delete song"
            aria-label={`Delete ${song.title}`}
            className="rounded-full p-1.5 text-[#b3b3b3] transition hover:bg-red-500/15 hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
