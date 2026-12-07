import axios from 'axios';
import { API_CONFIG, STORAGE_KEYS, ERROR_MESSAGES, ENDPOINTS } from '../constants/appConstants';

// Helper to get auth from localStorage
function getAuth() {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.AUTH);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
});

// Request interceptor - Add access token
apiClient.interceptors.request.use(
  (config) => {
    const auth = getAuth();
    if (auth?.accessToken) {
      config.headers.Authorization = `Bearer ${auth.accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle token refresh and errors
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 - Token refresh
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url.includes('auth/login')) {
      originalRequest._retry = true;

      const auth = getAuth();
      if (!auth?.refreshToken) {
        localStorage.removeItem(STORAGE_KEYS.AUTH);
        window.location.href = '/sarfaesi-management/login';
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        });
      }

      isRefreshing = true;

      try {
        const res = await apiClient.post(ENDPOINTS.AUTH.REFRESH, {
          refresh_token: auth.refreshToken,
        });

        const newToken = res.data.access_token;
        const updatedAuth = { ...auth, accessToken: newToken };
        
        localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(updatedAuth));
        apiClient.defaults.headers.common.Authorization = `Bearer ${newToken}`;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        processQueue(null, newToken);
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem(STORAGE_KEYS.AUTH);
        window.location.href = '/sarfaesi-management/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Global error handler
 * Returns user-friendly error message
 */
export const handleApiError = (error) => {
  if (!error.response) {
    console.log(error)
    return ERROR_MESSAGES.NETWORK_ERROR;
  }

  const { status, data } = error.response;
  let message = data?.message || data?.detail;

  if (Array.isArray(message)) {
    message = message.map(err => typeof err === 'object' ? (err.msg || JSON.stringify(err)) : err).join(', ');
  } else if (typeof message === 'object' && message !== null) {
    message = JSON.stringify(message);
  }

  switch (status) {
    case 400:
      return message || ERROR_MESSAGES.VALIDATION_ERROR;
    case 401:
      return data?.detail || ERROR_MESSAGES.UNAUTHORIZED;
    case 403:
      return ERROR_MESSAGES.FORBIDDEN;
    case 404:
      return ERROR_MESSAGES.NOT_FOUND;
    case 422:
      return message || ERROR_MESSAGES.VALIDATION_ERROR;
    case 500:
      return ERROR_MESSAGES.SERVER_ERROR;
    default:
      return message || ERROR_MESSAGES.UNKNOWN_ERROR;
  }
};
