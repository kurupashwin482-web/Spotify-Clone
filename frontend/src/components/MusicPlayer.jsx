import {
  AlertCircle,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import usePlayer from '../hooks/usePlayer';
import { formatTime, getArtistName } from '../utils/formatters';
import Artwork from './Artwork';

export default function MusicPlayer() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    audioError,
    hasNext,
    hasPrevious,
    togglePlay,
    playNext,
    playPrevious,
    seek,
    setVolume,
    toggleMute,
  } = usePlayer();

  const progressPercent =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const volumePercent = Math.round(effectiveVolume * 100);

  return (
    <footer className="z-30 flex h-20 shrink-0 items-center justify-between gap-3 border-t border-white/10 bg-black px-3 sm:h-[84px] sm:px-5">
      {/* Left: Current song metadata */}
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:max-w-[30%]">
        {currentSong ? (
          <>
            <Link
              to={`/songs/${currentSong._id}`}
              className="h-12 w-12 shrink-0 overflow-hidden rounded-md bg-[#242424] shadow sm:h-14 sm:w-14"
            >
              <Artwork
                src={currentSong.coverImageUrl}
                alt={currentSong.title}
                type="music"
                className="h-full w-full"
                iconClassName="h-6 w-6"
              />
            </Link>
            <div className="min-w-0">
              <Link
                to={`/songs/${currentSong._id}`}
                className="block truncate text-sm font-semibold text-white hover:underline"
              >
                {currentSong.title}
              </Link>
              <p className="truncate text-xs text-[#b3b3b3]">
                {getArtistName(currentSong.artist)}
              </p>
              {audioError ? (
                <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-red-400">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  <span>{audioError}</span>
                </p>
              ) : null}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3 text-xs text-[#7c7c7c]">
            <div className="h-12 w-12 shrink-0 rounded-md bg-[#181818]" />
            <span className="hidden sm:inline">Select a song to start listening</span>
          </div>
        )}
      </div>

      {/* Center: Transport controls + progress bar */}
      <div className="flex max-w-[44%] flex-1 flex-col items-center gap-1.5 sm:max-w-xl">
        <div className="flex items-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={playPrevious}
            disabled={!currentSong || !hasPrevious}
            aria-label="Previous song"
            className="text-[#b3b3b3] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <SkipBack className="h-5 w-5 fill-current" />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            disabled={!currentSong}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:w-9"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={playNext}
            disabled={!currentSong || !hasNext}
            aria-label="Next song"
            className="text-[#b3b3b3] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <SkipForward className="h-5 w-5 fill-current" />
          </button>
        </div>

        <div className="flex w-full items-center gap-2">
          <span className="w-9 text-right text-[11px] tabular-nums text-[#a7a7a7]">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.5}
            value={Math.min(currentTime, duration || 0)}
            disabled={!currentSong || !duration}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Seek audio position"
            style={{
              background: `linear-gradient(to right, #1DB954 ${progressPercent}%, #4d4d4d ${progressPercent}%)`,
            }}
            className="spotify-slider h-1 w-full rounded-full"
          />
          <span className="w-9 text-[11px] tabular-nums text-[#a7a7a7]">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Right: Volume control */}
      <div className="hidden flex-1 items-center justify-end gap-2 sm:flex sm:max-w-[30%]">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
          className="rounded-full p-1.5 text-[#b3b3b3] transition hover:text-white"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="h-5 w-5" />
          ) : (
            <Volume2 className="h-5 w-5" />
          )}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={effectiveVolume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Volume"
          style={{
            background: `linear-gradient(to right, #1DB954 ${volumePercent}%, #4d4d4d ${volumePercent}%)`,
          }}
          className="spotify-slider h-1 w-24 rounded-full lg:w-28"
        />
      </div>
    </footer>
  );
}
