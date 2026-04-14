const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = {
  async request(method: string, path: string, body?: object, token?: string) {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const storedToken = token || localStorage.getItem('token');
    if (storedToken) headers['Authorization'] = `Bearer ${storedToken}`;

    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    return res.json();
  },

  get: (path: string) => api.request('GET', path),
  post: (path: string, body: object) => api.request('POST', path, body),
  patch: (path: string, body: object) => api.request('PATCH', path, body),
  put: (path: string, body: object) => api.request('PUT', path, body),
  delete: (path: string) => api.request('DELETE', path),
};

// Auth
export const authAPI = {
  login: (email: string, password: string, role: string) =>
    api.post('/auth/login', { email, password, role }),
  registerStudent: (data: object) => api.post('/auth/register/student', data),
  registerWarden: (data: object) => api.post('/auth/register/warden', data),
  registerManagement: (data: object) => api.post('/auth/register/management', data),
  getMe: () => api.get('/auth/me'),
};

// Complaints
export const complaintsAPI = {
  create: (data: object) => api.post('/complaints', data),
  getMy: () => api.get('/complaints/my'),
  getWardenComplaints: () => api.get('/complaints/warden'),
  getManagementComplaints: () => api.get('/complaints/management'),
  updateStatus: (id: string, status: string, resolutionNotes?: string) =>
    api.patch(`/complaints/${id}/status`, { status, resolutionNotes }),
};

// Outpasses
export const outpassAPI = {
  apply: (data: object) => api.post('/outpasses', data),
  getMy: () => api.get('/outpasses/my'),
  getPending: () => api.get('/outpasses/pending'),
  getApproved: () => api.get('/outpasses/approved'),
  getAll: () => api.get('/outpasses/all'),
  updateStatus: (id: string, status: string, rejectionReason?: string) =>
    api.patch(`/outpasses/${id}/status`, { status, rejectionReason }),
  verifyQR: (uniqueCode: string) => api.post('/outpasses/verify-qr', { uniqueCode }),
};

// Settings
export const settingsAPI = {
  get: (key: string) => api.get(`/settings/${key}`),
  update: (key: string, value: string) => api.put(`/settings/${key}`, { value }),
};

// Analytics
export const analyticsAPI = {
  getStats: () => api.get('/analytics'),
};

// Notifications
export const notificationAPI = {
  getRecent: () => api.get('/notifications'),
};

// Export (open URLs directly for download)
export const exportAPI = {
  downloadStudents: () => {
    const token = localStorage.getItem('token');
    window.open(`${API_BASE}/export/students?token=${token}`, '_blank');
  },
  downloadOuting: () => {
    const token = localStorage.getItem('token');
    window.open(`${API_BASE}/export/outpasses?token=${token}`, '_blank');
  },
  downloadComplaints: () => {
    const token = localStorage.getItem('token');
    window.open(`${API_BASE}/export/complaints?token=${token}`, '_blank');
  },
  downloadOutpasses: () => {
    const token = localStorage.getItem('token');
    window.open(`${API_BASE}/export/outpasses?token=${token}`, '_blank');
  },
  downloadAll: () => {
    const token = localStorage.getItem('token');
    window.open(`${API_BASE}/export/all?token=${token}`, '_blank');
  },
};

// Users Management
export const usersAPI = {
  getAll: () => api.get('/users'),
  create: (role: string, data: object) => api.post(`/users/create/${role}`, data),
  toggleStatus: (id: string) => api.patch(`/users/${id}/toggle-status`, {}),
  delete: (id: string) => api.delete(`/users/${id}`),
  resetPassword: (id: string, newPassword: string) =>
    api.patch(`/users/${id}/reset-password`, { newPassword }),
  update: (id: string, data: object) => api.put(`/users/${id}`, data),
};

export default api;
