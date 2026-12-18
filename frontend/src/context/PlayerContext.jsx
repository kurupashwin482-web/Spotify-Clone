import { createContext, useCallback, useEffect, useRef, useState } from 'react';

export const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);

  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [audioError, setAudioError] = useState(null);

  // Initialize persistent HTMLAudioElement once
  if (!audioRef.current) {
    audioRef.current = new Audio();
    audioRef.current.preload = 'metadata';
    audioRef.current.volume = 0.8;
  }

  const playSongAtIndex = useCallback((list, index) => {
    const target = list[index];
    if (!target || !target.audioUrl) {
      setAudioError('Audio file is unavailable for this track.');
      setIsPlaying(false);
      return;
    }

    const audio = audioRef.current;
    setAudioError(null);
    setQueue(list);
    setCurrentIndex(index);
    setCurrentSong(target);
    setCurrentTime(0);
    setDuration(0);

    audio.src = target.audioUrl;
    audio.load();
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch(() => {
        setIsPlaying(false);
        setAudioError('Unable to play this audio file.');
      });
  }, []);

  const playSong = useCallback(
    (song, songList) => {
      if (!song) return;

      if (currentSong?._id === song._id && !songList) {
        const audio = audioRef.current;
        if (isPlaying) {
          audio.pause();
          setIsPlaying(false);
        } else {
          audio
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => setAudioError('Unable to resume playback.'));
        }
        return;
      }

      const list = Array.isArray(songList) && songList.length > 0 ? songList : [song];
      const idx = list.findIndex((item) => item._id === song._id);
      if (idx === -1) {
        playSongAtIndex([song, ...list], 0);
      } else {
        playSongAtIndex(list, idx);
      }
    },
    [currentSong, isPlaying, playSongAtIndex]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!currentSong) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      setAudioError(null);
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
          setAudioError('Unable to play this audio file.');
        });
    }
  }, [currentSong, isPlaying]);

  const playNext = useCallback(() => {
    if (queue.length === 0 || currentIndex === -1) return;
    const nextIndex = currentIndex + 1;
    if (nextIndex < queue.length) {
      playSongAtIndex(queue, nextIndex);
    } else {
      setIsPlaying(false);
    }
  }, [queue, currentIndex, playSongAtIndex]);

  const playPrevious = useCallback(() => {
    const audio = audioRef.current;
    if (!currentSong) return;

    if (audio.currentTime > 3 || currentIndex <= 0) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    playSongAtIndex(queue, currentIndex - 1);
  }, [currentSong, currentIndex, queue, playSongAtIndex]);

  const seek = useCallback((time) => {
    const audio = audioRef.current;
    if (!Number.isFinite(time)) return;
    audio.currentTime = time;
    setCurrentTime(time);
  }, []);

  const setVolume = useCallback((nextVolume) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    const audio = audioRef.current;
    audio.volume = clamped;
    audio.muted = clamped === 0;
    setVolumeState(clamped);
    setIsMuted(clamped === 0);
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    const nextMuted = !isMuted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
  }, [isMuted]);

  const clearPlayer = useCallback(() => {
    const audio = audioRef.current;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    setCurrentSong(null);
    setQueue([]);
    setCurrentIndex(-1);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(null);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const handleLoadedMetadata = () => setDuration(audio.duration || 0);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleError = () => {
      setIsPlaying(false);
      if (audio.src) {
        setAudioError('Audio stream could not be loaded.');
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    const handleEnded = () => {
      if (currentIndex + 1 < queue.length) {
        playSongAtIndex(queue, currentIndex + 1);
      } else {
        setIsPlaying(false);
        setCurrentTime(0);
      }
    };

    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, [currentIndex, queue, playSongAtIndex]);

  const hasNext = currentIndex >= 0 && currentIndex + 1 < queue.length;
  const hasPrevious = currentIndex > 0 || currentTime > 3;

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        queue,
        currentIndex,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        audioError,
        hasNext,
        hasPrevious,
        playSong,
        togglePlay,
        playNext,
        playPrevious,
        seek,
        setVolume,
        toggleMute,
        clearPlayer,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}
