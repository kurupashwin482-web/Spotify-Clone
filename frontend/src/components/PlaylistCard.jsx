import { Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import usePlayer from '../hooks/usePlayer';
import { getOwnerName } from '../utils/formatters';
import Artwork from './Artwork';

export default function PlaylistCard({ playlist }) {
  const { currentSong, isPlaying, playSong } = usePlayer();
  const songs = playlist.songs || [];
  const isPlaylistActive = songs.some((s) => s?._id === currentSong?._id);
  const isPlaylistPlaying = isPlaylistActive && isPlaying;

  const handlePlayPlaylist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (songs.length === 0) return;
    playSong(songs[0], songs);
  };

  return (
    <Link
      to={`/playlists/${playlist._id}`}
      className="group flex flex-col rounded-lg bg-[#181818] p-3.5 transition duration-200 hover:bg-[#282828]"
    >
      <div className="relative mb-3 aspect-square w-full overflow-hidden rounded-md bg-[#242424] shadow-lg">
        <Artwork
          src={playlist.coverImageUrl}
          alt={playlist.title}
          type="playlist"
          className="h-full w-full transition duration-300 group-hover:scale-105"
        />
        {songs.length > 0 ? (
          <button
            type="button"
            onClick={handlePlayPlaylist}
            aria-label={
              isPlaylistPlaying
                ? `Pause ${playlist.title}`
                : `Play ${playlist.title}`
            }
            className={`absolute right-2 bottom-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#1DB954] text-black shadow-xl transition-all duration-200 hover:scale-105 hover:bg-[#1ed760] ${
              isPlaylistPlaying
                ? 'translate-y-0 opacity-100'
                : 'translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100'
            }`}
          >
            {isPlaylistPlaying ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            )}
          </button>
        ) : null}
      </div>

      <h3 className="truncate text-sm font-bold text-white">{playlist.title}</h3>
      <p className="mt-1 truncate text-xs text-[#b3b3b3]">
        By {getOwnerName(playlist.owner)}
      </p>
      <p className="mt-1 text-[11px] text-[#7c7c7c]">
        {songs.length} {songs.length === 1 ? 'song' : 'songs'}
      </p>
    </Link>
  );
}
