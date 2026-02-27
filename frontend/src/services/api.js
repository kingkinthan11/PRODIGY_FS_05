import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('vibe_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
};

export const postAPI = {
  getFeed: (page = 1) => API.get(`/posts/feed?page=${page}`),
  getExplore: (page = 1, tag = '') => API.get(`/posts/explore?page=${page}&tag=${tag}`),
  create: (data) => API.post('/posts', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => API.delete(`/posts/${id}`),
  like: (id) => API.post(`/posts/${id}/like`),
  getComments: (id) => API.get(`/posts/${id}/comments`),
  addComment: (id, data) => API.post(`/posts/${id}/comments`, data),
};

export const userAPI = {
  getProfile: (username) => API.get(`/users/${username}`),
  updateProfile: (data) => API.put('/users/profile', data),
  follow: (id) => API.post(`/users/${id}/follow`),
  search: (q) => API.get(`/users/search?q=${q}`),
  getSuggested: () => API.get('/users/suggested'),
  getNotifications: () => API.get('/users/notifications'),
  markNotificationsRead: () => API.put('/users/notifications/read'),
};

export default API;
