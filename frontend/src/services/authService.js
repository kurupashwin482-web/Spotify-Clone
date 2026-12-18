import api, { performSingleFlightRefresh } from './api';

export async function signup(payload) {
  const { data } = await api.post('/api/auth/signup', payload);
  return data;
}

export async function login(payload) {
  const { data } = await api.post('/api/auth/login', payload);
  return data;
}

export async function refreshSession() {
  return performSingleFlightRefresh();
}

export async function logout() {
  const { data } = await api.post('/api/auth/logout', null, {
    skipAuthRefresh: true,
  });
  return data;
}
