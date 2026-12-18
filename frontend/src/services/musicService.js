import api from './api';

export async function getAllMusic() {
  const { data } = await api.get('/api/music');
  return data;
}

export async function getMyMusic(config = {}) {
  const { data } = await api.get('/api/music/my-songs', config);
  return data;
}

export async function getMusicById(id) {
  const { data } = await api.get(`/api/music/${id}`);
  return data;
}

export async function uploadMusic(formData, onUploadProgress) {
  const { data } = await api.post('/api/music/upload', formData, {
    onUploadProgress,
  });
  return data;
}

export async function updateMusic(id, formData, onUploadProgress) {
  const { data } = await api.patch(`/api/music/${id}`, formData, {
    onUploadProgress,
  });
  return data;
}

export async function deleteMusic(id) {
  const { data } = await api.delete(`/api/music/${id}`);
  return data;
}
