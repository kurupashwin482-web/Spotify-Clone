import { Disc3, ListMusic, Music2 } from 'lucide-react';
import { useState } from 'react';

const ICON_MAP = {
  music: Music2,
  album: Disc3,
  playlist: ListMusic,
};

export default function Artwork({
  src,
  alt,
  type = 'music',
  className = 'h-full w-full',
  iconClassName = 'h-10 w-10',
}) {
  const [failed, setFailed] = useState(false);
  const Icon = ICON_MAP[type] || Music2;

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#2b2b2b] via-[#202020] to-[#141414] text-[#b3b3b3] ${className}`}
      >
        <Icon className={iconClassName} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || 'Cover artwork'}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
