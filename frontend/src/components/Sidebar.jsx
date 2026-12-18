import {
  Disc3,
  Home,
  Library,
  ListMusic,
  Mic2,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useLibrary from '../hooks/useLibrary';
import useToast from '../hooks/useToast';
import { getArtistName, getOwnerName } from '../utils/formatters';
import Artwork from './Artwork';

export default function Sidebar({
  isMobileOpen,
  onCloseMobile,
  onOpenCreatePlaylist,
  onOpenCreateAlbum,
  onOpenUploadSong,
}) {
  const { isAuthenticated, isArtist } = useAuth();
  const { myPlaylists, myAlbums, publicPlaylists, publicAlbums } = useLibrary();
  const { showInfo } = useToast();
  const navigate = useNavigate();

  const [filter, setFilter] = useState('all'); // 'all' | 'playlists' | 'albums'
  const [showCreateMenu, setShowCreateMenu] = useState(false);

  const playlistsToShow =
    isAuthenticated && myPlaylists.length > 0 ? myPlaylists : publicPlaylists;
  const albumsToShow =
    isArtist && myAlbums.length > 0 ? myAlbums : publicAlbums;

  const handleCreateClick = () => {
    if (!isAuthenticated) {
      showInfo('Please log in to create playlists.');
      navigate('/login');
      onCloseMobile?.();
      return;
    }

    if (isArtist) {
      setShowCreateMenu((prev) => !prev);
    } else {
      onOpenCreatePlaylist();
    }
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-4 rounded-md px-3 py-2.5 text-sm font-bold transition ${
      isActive ? 'text-white bg-white/10' : 'text-[#b3b3b3] hover:text-white'
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col gap-2">
      {/* Top branding + navigation card */}
      <div className="rounded-lg bg-[#121212] p-4">
        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1DB954] text-black">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 fill-current"
                aria-hidden="true"
              >
                <path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2Zm4.586 14.424a.623.623 0 0 1-.857.207c-2.348-1.435-5.304-1.76-8.785-.964a.625.625 0 0 1-.278-1.219c3.809-.87 7.077-.496 9.713 1.115a.625.625 0 0 1 .207.861Zm1.224-2.722a.78.78 0 0 1-1.072.257c-2.687-1.652-6.785-2.13-9.965-1.166a.78.78 0 0 1-.452-1.494c3.632-1.102 8.147-.568 11.233 1.328a.78.78 0 0 1 .256 1.075Zm.105-2.835C14.692 8.95 9.375 8.775 6.297 9.71a.937.937 0 1 1-.543-1.794c3.532-1.072 9.404-.865 13.115 1.338a.937.937 0 0 1-.954 1.613Z" />
              </svg>
            </span>
            <span className="text-lg font-extrabold tracking-tight">
              Spotify Clone
            </span>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-full p-1 text-[#b3b3b3] hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          <NavLink to="/" end className={navLinkClass} onClick={onCloseMobile}>
            <Home className="h-5 w-5" />
            <span>Home</span>
          </NavLink>
          <NavLink
            to="/search"
            className={navLinkClass}
            onClick={onCloseMobile}
          >
            <Search className="h-5 w-5" />
            <span>Search</span>
          </NavLink>
          {isArtist ? (
            <NavLink
              to="/artist/studio"
              className={navLinkClass}
              onClick={onCloseMobile}
            >
              <Mic2 className="h-5 w-5 text-[#1DB954]" />
              <span>Artist Studio</span>
            </NavLink>
          ) : null}
        </nav>
      </div>

      {/* Your Library card */}
      <div className="flex min-h-0 flex-1 flex-col rounded-lg bg-[#121212] p-3">
        <div className="relative mb-3 flex items-center justify-between px-1">
          <NavLink
            to="/library"
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `flex items-center gap-2.5 text-sm font-bold transition ${
                isActive ? 'text-white' : 'text-[#b3b3b3] hover:text-white'
              }`
            }
          >
            <Library className="h-5 w-5" />
            <span>Your Library</span>
          </NavLink>

          <button
            type="button"
            onClick={handleCreateClick}
            title={isArtist ? 'Create playlist, album, or upload' : 'Create playlist'}
            aria-label="Create playlist or media"
            className="rounded-full p-1.5 text-[#b3b3b3] transition hover:bg-white/10 hover:text-white"
          >
            <Plus className="h-5 w-5" />
          </button>

          {showCreateMenu && isArtist ? (
            <div className="absolute top-9 right-0 z-30 w-48 rounded-lg border border-white/10 bg-[#282828] p-1.5 shadow-2xl">
              <button
                type="button"
                onClick={() => {
                  setShowCreateMenu(false);
                  onOpenCreatePlaylist();
                }}
                className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-xs font-semibold text-white hover:bg-white/10"
              >
                <ListMusic className="h-4 w-4 text-[#1DB954]" />
                Create Playlist
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreateMenu(false);
                  onOpenCreateAlbum();
                }}
                className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-xs font-semibold text-white hover:bg-white/10"
              >
                <Disc3 className="h-4 w-4 text-[#1DB954]" />
                Create Album
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreateMenu(false);
                  onOpenUploadSong();
                }}
                className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-xs font-semibold text-white hover:bg-white/10"
              >
                <Upload className="h-4 w-4 text-[#1DB954]" />
                Upload Song
              </button>
            </div>
          ) : null}
        </div>

        {/* Filter pills */}
        <div className="mb-3 flex flex-wrap gap-1.5 px-1">
          {[
            { id: 'all', label: 'All' },
            { id: 'playlists', label: 'Playlists' },
            { id: 'albums', label: 'Albums' },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilter(pill.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                filter === pill.id
                  ? 'bg-white text-black'
                  : 'bg-[#242424] text-white hover:bg-[#2e2e2e]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {/* Library list */}
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
          {filter !== 'albums' ? (
            <>
              <p className="px-2 pt-1 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#7c7c7c]">
                {isAuthenticated && myPlaylists.length > 0
                  ? 'Your Playlists'
                  : 'Playlists'}
              </p>
              {playlistsToShow.length === 0 ? (
                <p className="px-2 py-2 text-xs text-[#7c7c7c]">
                  No playlists yet.
                </p>
              ) : (
                playlistsToShow.map((playlist) => (
                  <NavLink
                    key={playlist._id}
                    to={`/playlists/${playlist._id}`}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-md p-2 transition ${
                        isActive ? 'bg-[#282828]' : 'hover:bg-[#1f1f1f]'
                      }`
                    }
                  >
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded bg-[#242424]">
                      <Artwork
                        src={playlist.coverImageUrl}
                        alt={playlist.title}
                        type="playlist"
                        className="h-full w-full"
                        iconClassName="h-5 w-5"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">
                        {playlist.title}
                      </p>
                      <p className="truncate text-xs text-[#b3b3b3]">
                        Playlist • {getOwnerName(playlist.owner)}
                      </p>
                    </div>
                  </NavLink>
                ))
              )}
            </>
          ) : null}

          {filter !== 'playlists' ? (
            <>
              <p className="px-2 pt-3 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#7c7c7c]">
                {isArtist && myAlbums.length > 0 ? 'Your Albums' : 'Albums'}
              </p>
              {albumsToShow.length === 0 ? (
                <p className="px-2 py-2 text-xs text-[#7c7c7c]">
                  No albums available yet.
                </p>
              ) : (
                albumsToShow.map((album) => (
                  <NavLink
                    key={album._id}
                    to={`/albums/${album._id}`}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-md p-2 transition ${
                        isActive ? 'bg-[#282828]' : 'hover:bg-[#1f1f1f]'
                      }`
                    }
                  >
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded bg-[#242424]">
                      <Artwork
                        src={album.coverImageUrl}
                        alt={album.title}
                        type="album"
                        className="h-full w-full"
                        iconClassName="h-5 w-5"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">
                        {album.title}
                      </p>
                      <p className="truncate text-xs text-[#b3b3b3]">
                        Album • {getArtistName(album.artist)}
                      </p>
                    </div>
                  </NavLink>
                ))
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col lg:flex">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {isMobileOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-50 h-full w-72 bg-black p-2">
            {sidebarContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
