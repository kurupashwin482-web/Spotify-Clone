import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AddToPlaylistModal from '../components/AddToPlaylistModal';
import CreateAlbumModal from '../components/CreateAlbumModal';
import CreatePlaylistModal from '../components/CreatePlaylistModal';
import MusicPlayer from '../components/MusicPlayer';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import UploadSongModal from '../components/UploadSongModal';

export default function MainLayout() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);
  const [isCreateAlbumOpen, setIsCreateAlbumOpen] = useState(false);
  const [isUploadSongOpen, setIsUploadSongOpen] = useState(false);
  const [playlistTargetSong, setPlaylistTargetSong] = useState(null);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-black text-white">
      <div className="flex min-h-0 flex-1 gap-2 p-2 pb-0">
        <Sidebar
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          onOpenCreatePlaylist={() => setIsCreatePlaylistOpen(true)}
          onOpenCreateAlbum={() => setIsCreateAlbumOpen(true)}
          onOpenUploadSong={() => setIsUploadSongOpen(true)}
        />

        <main className="relative flex min-w-0 flex-1 flex-col overflow-y-auto rounded-lg bg-gradient-to-b from-[#1f1f1f] via-[#121212] to-[#121212]">
          <Navbar onOpenMobileMenu={() => setIsMobileSidebarOpen(true)} />
          <div className="flex-1 px-4 pt-2 pb-8 sm:px-6">
            <Outlet
              context={{
                openAddToPlaylist: (song) => setPlaylistTargetSong(song),
                openCreatePlaylist: () => setIsCreatePlaylistOpen(true),
                openCreateAlbum: () => setIsCreateAlbumOpen(true),
                openUploadSong: () => setIsUploadSongOpen(true),
              }}
            />
          </div>
        </main>
      </div>

      <MusicPlayer />

      <CreatePlaylistModal
        isOpen={isCreatePlaylistOpen}
        onClose={() => setIsCreatePlaylistOpen(false)}
      />

      <CreateAlbumModal
        isOpen={isCreateAlbumOpen}
        onClose={() => setIsCreateAlbumOpen(false)}
      />

      <UploadSongModal
        isOpen={isUploadSongOpen}
        onClose={() => setIsUploadSongOpen(false)}
      />

      <AddToPlaylistModal
        isOpen={Boolean(playlistTargetSong)}
        onClose={() => setPlaylistTargetSong(null)}
        song={playlistTargetSong}
        onCreatePlaylistRequest={() => setIsCreatePlaylistOpen(true)}
      />
    </div>
  );
}
