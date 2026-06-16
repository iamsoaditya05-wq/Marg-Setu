import axios, { AxiosInstance, AxiosError } from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as typeof error.config & { _retry?: boolean };
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');
        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
        localStorage.setItem('accessToken', data.data.accessToken);
        original.headers!.Authorization = `Bearer ${data.data.accessToken}`;
        return api(original);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth
export const authAPI = {
  register: (data: object) => api.post('/auth/register', data),
  login: (data: object) => api.post('/auth/login', data),
  logout: (data: object) => api.post('/auth/logout', data),
  getMe: () => api.get('/auth/me'),
  refresh: (data: object) => api.post('/auth/refresh', data),
};

// Complaints
export const complaintAPI = {
  getAll: (params?: object) => api.get('/complaints', { params }),
  getById: (id: string) => api.get(`/complaints/${id}`),
  create: (data: FormData) => api.post('/complaints', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateStatus: (id: string, data: object) => api.patch(`/complaints/${id}/status`, data),
  upvote: (id: string) => api.post(`/complaints/${id}/upvote`),
  addComment: (id: string, data: object) => api.post(`/complaints/${id}/comments`, data),
  getMapData: () => api.get('/complaints/map'),
};

// Projects
export const projectAPI = {
  getAll: (params?: object) => api.get('/projects', { params }),
  getById: (id: string) => api.get(`/projects/${id}`),
  create: (data: object) => api.post('/projects', data),
  update: (id: string, data: object) => api.patch(`/projects/${id}`, data),
};

// Pollution
export const pollutionAPI = {
  getAll: (params?: object) => api.get('/pollution', { params }),
  create: (data: FormData) => api.post('/pollution', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getHeatmap: () => api.get('/pollution/heatmap'),
};

// Traffic
export const trafficAPI = {
  getAlerts: () => api.get('/traffic'),
  createAlert: (data: object) => api.post('/traffic', data),
  updateAlert: (id: string, data: object) => api.patch(`/traffic/${id}`, data),
};

// Notifications
export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
};

// Analytics
export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getPollutionTrends: () => api.get('/analytics/pollution'),
};

// Admin
export const adminAPI = {
  getUsers: (params?: object) => api.get('/admin/users', { params }),
  createUser: (data: object) => api.post('/admin/users', data),
  updateUser: (id: string, data: object) => api.patch(`/admin/users/${id}`, data),
  getDepartments: () => api.get('/admin/departments'),
};

// User
export const userAPI = {
  updateProfile: (data: FormData) => api.patch('/users/me', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getLeaderboard: () => api.get('/users/leaderboard'),
};
