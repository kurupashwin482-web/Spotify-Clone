import axios from 'axios';

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? 'http://localhost:3000' : ''),
  withCredentials: true,
});

let refreshPromise = null;
let onSessionExpiredHandler = null;

export function setSessionExpiredHandler(handler) {
  onSessionExpiredHandler = handler;
}

export function performSingleFlightRefresh() {
  if (!refreshPromise) {
    refreshPromise = api
      .post('/api/auth/refresh', null, { skipAuthRefresh: true })
      .then((res) => res.data)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

const AUTH_BYPASS_PATHS = [
  '/api/auth/login',
  '/api/auth/signup',
  '/api/auth/refresh',
  '/api/auth/logout',
];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || '';

    const isAuthBypass = AUTH_BYPASS_PATHS.some((path) =>
      requestUrl.includes(path)
    );

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.skipAuthRefresh ||
      isAuthBypass
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      await performSingleFlightRefresh();
      return api(originalRequest);
    } catch (refreshError) {
      if (onSessionExpiredHandler) {
        onSessionExpiredHandler();
      }
      return Promise.reject(refreshError);
    }
  }
);

export default api;
