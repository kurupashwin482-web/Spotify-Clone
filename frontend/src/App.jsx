import { HashRouter, Route, Routes } from 'react-router-dom';
import ArtistRoute from './components/ArtistRoute';
import ProtectedRoute from './components/ProtectedRoute';
import ToastContainer from './components/ToastContainer';
import { AuthProvider } from './context/AuthContext';
import { LibraryProvider } from './context/LibraryContext';
import { PlayerProvider } from './context/PlayerContext';
import { ToastProvider } from './context/ToastContext';
import MainLayout from './layouts/MainLayout';
import AlbumDetails from './pages/AlbumDetails';
import ArtistDashboard from './pages/ArtistDashboard';
import Home from './pages/Home';
import Library from './pages/Library';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import PlaylistDetails from './pages/PlaylistDetails';
import Search from './pages/Search';
import Signup from './pages/Signup';
import SongDetails from './pages/SongDetails';

export default function App() {
  return (
    <HashRouter>
      <ToastProvider>
        <AuthProvider>
          <LibraryProvider>
            <PlayerProvider>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                <Route element={<MainLayout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/search" element={<Search />} />
                  <Route path="/library" element={<Library />} />
                  <Route path="/songs/:id" element={<SongDetails />} />
                  <Route path="/albums/:id" element={<AlbumDetails />} />
                  <Route path="/playlists/:id" element={<PlaylistDetails />} />
                  <Route
                    path="/artist/studio"
                    element={
                      <ProtectedRoute>
                        <ArtistRoute>
                          <ArtistDashboard />
                        </ArtistRoute>
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
              <ToastContainer />
            </PlayerProvider>
          </LibraryProvider>
        </AuthProvider>
      </ToastProvider>
    </HashRouter>
  );
}
