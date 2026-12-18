import api from './api';

export async function getAllAlbums() {
  const { data } = await api.get('/api/albums');
  return data;
}

export async function getMyAlbums() {
  const { data } = await api.get('/api/albums/my-albums');
  return data;
}

export async function getAlbumById(id) {
  const { data } = await api.get(`/api/albums/${id}`);
  return data;
}

export async function createAlbum(formData) {
  const { data } = await api.post('/api/albums', formData);
  return data;
}

export async function updateAlbum(id, formData) {
  const { data } = await api.patch(`/api/albums/${id}`, formData);
  return data;
}

export async function addSongToAlbum(albumId, songId) {
  const { data } = await api.post(`/api/albums/${albumId}/songs`, { songId });
  return data;
}

export async function removeSongFromAlbum(albumId, songId) {
  const { data } = await api.delete(`/api/albums/${albumId}/songs/${songId}`);
  return data;
}

export async function deleteAlbum(id) {
  const { data } = await api.delete(`/api/albums/${id}`);
  return data;
}
