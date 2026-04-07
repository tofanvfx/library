import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(err);
  }
);

// ==================== Auth ====================
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// ==================== Books ====================
export const booksAPI = {
  getAll: (params) => api.get('/books', { params }),
  getById: (id) => api.get(`/books/${id}`),
  getRecommended: () => api.get('/books/recommended'),
};

// ==================== Requests ====================
export const requestsAPI = {
  create: (bookId) => api.post('/requests', { book_id: bookId }),
  getMy: (status) => api.get('/requests/my', { params: status ? { status } : {} }),
  cancel: (id) => api.put(`/requests/${id}/cancel`),
  returnBook: (id) => api.put(`/requests/${id}/return`),
  // Admin
  getAll: (params) => api.get('/requests/admin', { params }),
  approve: (id, note) => api.put(`/requests/${id}/approve`, { admin_note: note }),
  reject: (id, note) => api.put(`/requests/${id}/reject`, { admin_note: note }),
};

// ==================== Notifications ====================
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  markRead: () => api.put('/notifications/read'),
};

// ==================== Admin ====================
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  createBook: (data) => api.post('/admin/books', data),
  updateBook: (id, data) => api.put(`/admin/books/${id}`, data),
  deleteBook: (id) => api.delete(`/admin/books/${id}`),
  getUsers: () => api.get('/admin/users'),
  toggleUserActive: (id) => api.put(`/admin/users/${id}/toggle-active`),
};

export default api;
