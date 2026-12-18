import { Disc3, ListMusic, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import AlbumCard from '../components/AlbumCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import PlaylistCard from '../components/PlaylistCard';
import useAuth from '../hooks/useAuth';
import useLibrary from '../hooks/useLibrary';

export default function Library() {
  const { isAuthenticated, isArtist } = useAuth();
  const {
    myPlaylists,
    myAlbums,
    publicPlaylists,
    publicAlbums,
    isLibraryLoading,
  } = useLibrary();
  const { openCreatePlaylist, openCreateAlbum } = useOutletContext();

  const [activeTab, setActiveTab] = useState('playlists');

  if (isLibraryLoading) {
    return <LoadingSpinner label="Loading library..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Library
          </h1>
          <p className="mt-1 text-sm text-[#b3b3b3]">
            Browse your collections, albums, and public playlists.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={openCreatePlaylist}
              className="inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-4 py-2 text-xs font-bold text-black transition hover:bg-[#1ed760]"
            >
              <Plus className="h-4 w-4" />
              New Playlist
            </button>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-white px-4 py-2 text-xs font-bold text-black transition hover:bg-neutral-200"
            >
              Log in to create playlists
            </Link>
          )}

          {isArtist ? (
            <button
              type="button"
              onClick={openCreateAlbum}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <Plus className="h-4 w-4" />
              New Album
            </button>
          ) : null}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('playlists')}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
            activeTab === 'playlists'
              ? 'bg-white text-black'
              : 'bg-[#242424] text-white hover:bg-[#2e2e2e]'
          }`}
        >
          Playlists
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('albums')}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
            activeTab === 'albums'
              ? 'bg-white text-black'
              : 'bg-[#242424] text-white hover:bg-[#2e2e2e]'
          }`}
        >
          Albums
        </button>
      </div>

      {activeTab === 'playlists' ? (
        <div className="space-y-8">
          {isAuthenticated ? (
            <section>
              <h2 className="mb-4 text-lg font-bold text-white">
                Your Playlists ({myPlaylists.length})
              </h2>
              {myPlaylists.length === 0 ? (
                <EmptyState
                  icon={ListMusic}
                  title="You haven't created any playlists yet"
                  description="Create your first playlist to organize songs across artists."
                  action={
                    <button
                      type="button"
                      onClick={openCreatePlaylist}
                      className="rounded-full bg-[#1DB954] px-5 py-2 text-sm font-bold text-black hover:bg-[#1ed760]"
                    >
                      Create Playlist
                    </button>
                  }
                />
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                  {myPlaylists.map((playlist) => (
                    <PlaylistCard key={playlist._id} playlist={playlist} />
                  ))}
                </div>
              )}
            </section>
          ) : null}

          <section>
            <h2 className="mb-4 text-lg font-bold text-white">
              All Public Playlists ({publicPlaylists.length})
            </h2>
            {publicPlaylists.length === 0 ? (
              <EmptyState
                icon={ListMusic}
                title="No public playlists available"
                description="Playlists created by users will appear here."
              />
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                {publicPlaylists.map((playlist) => (
                  <PlaylistCard key={playlist._id} playlist={playlist} />
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="space-y-8">
          {isArtist ? (
            <section>
              <h2 className="mb-4 text-lg font-bold text-white">
                Your Albums ({myAlbums.length})
              </h2>
              {myAlbums.length === 0 ? (
                <EmptyState
                  icon={Disc3}
                  title="You haven't created any albums yet"
                  description="Create an album and add your uploaded songs to it."
                  action={
                    <button
                      type="button"
                      onClick={openCreateAlbum}
                      className="rounded-full bg-[#1DB954] px-5 py-2 text-sm font-bold text-black hover:bg-[#1ed760]"
                    >
                      Create Album
                    </button>
                  }
                />
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                  {myAlbums.map((album) => (
                    <AlbumCard key={album._id} album={album} />
                  ))}
                </div>
              )}
            </section>
          ) : null}

          <section>
            <h2 className="mb-4 text-lg font-bold text-white">
              All Albums ({publicAlbums.length})
            </h2>
            {publicAlbums.length === 0 ? (
              <EmptyState
                icon={Disc3}
                title="No albums available"
                description="Albums released by artists will appear here."
              />
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                {publicAlbums.map((album) => (
                  <AlbumCard key={album._id} album={album} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
