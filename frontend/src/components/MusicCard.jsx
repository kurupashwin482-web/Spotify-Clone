import { Pause, Play, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import usePlayer from '../hooks/usePlayer';
import { getArtistName } from '../utils/formatters';
import Artwork from './Artwork';

export default function MusicCard({
  song,
  queueSongs,
  onAddToPlaylist,
  showAddButton = false,
}) {
  const { currentSong, isPlaying, playSong } = usePlayer();
  const isCurrent = currentSong?._id === song._id;
  const isThisPlaying = isCurrent && isPlaying;

  const handlePlayClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    playSong(song, queueSongs || [song]);
  };

  return (
    <div className="group relative flex flex-col rounded-lg bg-[#181818] p-3.5 transition duration-200 hover:bg-[#282828]">
      <div className="relative mb-3 aspect-square w-full overflow-hidden rounded-md bg-[#242424] shadow-lg">
        <Link to={`/songs/${song._id}`} className="block h-full w-full">
          <Artwork
            src={song.coverImageUrl}
            alt={song.title}
            type="music"
            className="h-full w-full transition duration-300 group-hover:scale-105"
          />
        </Link>

        <button
          type="button"
          onClick={handlePlayClick}
          aria-label={isThisPlaying ? `Pause ${song.title}` : `Play ${song.title}`}
          className={`absolute right-2 bottom-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#1DB954] text-black shadow-xl transition-all duration-200 hover:scale-105 hover:bg-[#1ed760] ${
            isThisPlaying
              ? 'translate-y-0 opacity-100'
              : 'translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100'
          }`}
        >
          {isThisPlaying ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          )}
        </button>
      </div>

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <Link
            to={`/songs/${song._id}`}
            className={`block truncate text-sm font-bold hover:underline ${
              isCurrent ? 'text-[#1DB954]' : 'text-white'
            }`}
          >
            {song.title}
          </Link>
          <p className="mt-1 truncate text-xs text-[#b3b3b3]">
            {getArtistName(song.artist)}
          </p>
        </div>

        {showAddButton && onAddToPlaylist ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddToPlaylist(song);
            }}
            title="Add to playlist"
            aria-label={`Add ${song.title} to playlist`}
            className="mt-0.5 shrink-0 rounded-full p-1 text-[#b3b3b3] opacity-100 transition hover:bg-white/10 hover:text-white sm:opacity-0 sm:group-hover:opacity-100"
          >
            <Plus className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {song.genre ? (
        <span className="mt-2 inline-block w-fit rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-[#b3b3b3]">
          {song.genre}
        </span>
      ) : null}
    </div>
  );
}
