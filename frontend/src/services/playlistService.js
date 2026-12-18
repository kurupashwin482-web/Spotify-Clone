import api from './api';

export async function getAllPlaylists() {
  const { data } = await api.get('/api/playlists');
  return data;
}

export async function getMyPlaylists() {
  const { data } = await api.get('/api/playlists/my-playlists');
  return data;
}

export async function getPlaylistById(id) {
  const { data } = await api.get(`/api/playlists/${id}`);
  return data;
}

export async function createPlaylist(formData) {
  const { data } = await api.post('/api/playlists', formData);
  return data;
}

export async function updatePlaylist(id, formData) {
  const { data } = await api.patch(`/api/playlists/${id}`, formData);
  return data;
}

export async function addSongToPlaylist(playlistId, songId) {
  const { data } = await api.post(`/api/playlists/${playlistId}/songs`, {
    songId,
  });
  return data;
}

export async function removeSongFromPlaylist(playlistId, songId) {
  const { data } = await api.delete(
    `/api/playlists/${playlistId}/songs/${songId}`
  );
  return data;
}

export async function deletePlaylist(id) {
  const { data } = await api.delete(`/api/playlists/${id}`);
  return data;
}
