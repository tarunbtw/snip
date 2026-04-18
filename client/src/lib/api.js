import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every request if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('snip_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('snip_token');
      localStorage.removeItem('snip_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// URLs API
export const urlsAPI = {
  shorten: (data) => api.post('/urls/shorten', data),
  getAll: () => api.get('/urls'),
  getDashboard: () => api.get('/urls/dashboard'),
  getStats: (id) => api.get(`/urls/${id}/stats`),
  delete: (id) => api.delete(`/urls/${id}`),
};

export default api;
