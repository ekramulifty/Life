// LifeFlow API Utility
// All frontend pages use this to communicate with the backend

const API_BASE = '/api'; // Relative URL works since frontend is served from same server

const api = {
  // Get JWT token from localStorage
  getToken: () => localStorage.getItem('lf_token'),
  getUser: () => JSON.parse(localStorage.getItem('lf_user') || 'null'),
  setAuth: (token, user) => {
    localStorage.setItem('lf_token', token);
    localStorage.setItem('lf_user', JSON.stringify(user));
  },
  clearAuth: () => {
    localStorage.removeItem('lf_token');
    localStorage.removeItem('lf_user');
  },

  // Base request method
  async request(method, endpoint, data = null) {
    const headers = { 'Content-Type': 'application/json' };
    const token = this.getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;

    const config = { method, headers };
    if (data) config.body = JSON.stringify(data);

    try {
      const res = await fetch(API_BASE + endpoint, config);
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'সার্ভার এরর');
      return json;
    } catch (err) {
      throw err;
    }
  },

  get: (endpoint) => api.request('GET', endpoint),
  post: (endpoint, data) => api.request('POST', endpoint, data),
  put: (endpoint, data) => api.request('PUT', endpoint, data),
  delete: (endpoint) => api.request('DELETE', endpoint),

  // Auth shortcuts
  login: (email, password) => api.post('/auth/login', { email, password }),
  registerDonor: (data) => api.post('/auth/register/donor', data),
  registerHospital: (data) => api.post('/auth/register/hospital', data),
  getMe: () => api.get('/auth/me'),

  // Donors
  getDonors: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return api.get('/donors' + (q ? '?' + q : ''));
  },
  getLeaderboard: () => api.get('/donors/leaderboard'),
  recordDonation: (data) => api.post('/donors/donate', data),

  // Admin
  getDashboard: () => api.get('/admin/dashboard'),
  getAdminDonors: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return api.get('/admin/donors' + (q ? '?' + q : ''));
  },
  getAdminHospitals: () => api.get('/admin/hospitals'),
  deleteUser: (id) => api.delete('/admin/user/' + id),
  updateInventory: (bloodGroup, data) => api.put('/admin/inventory/' + bloodGroup, data),
  getAdminRequests: () => api.get('/admin/requests'),
  updateRequestStatus: (id, data) => api.put('/admin/requests/' + id + '/status', data),

  // Requests
  createRequest: (data) => api.post('/requests', data),
  getMyRequests: () => api.get('/requests'),
  getActiveRequests: () => api.get('/requests/active'),
  cancelRequest: (id) => api.put('/requests/' + id + '/cancel', {}),

  // Inventory
  getInventory: () => api.get('/inventory'),
};

// Toast notification utility
function showToast(msg, type = 'success') {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.style.cssText = `
      position:fixed;bottom:2rem;right:2rem;padding:1rem 1.5rem;
      border-radius:14px;font-weight:600;display:none;
      box-shadow:0 8px 32px rgba(0,0,0,0.25);z-index:99999;
      font-family:'DM Sans',sans-serif;font-size:0.95rem;
      transition:all 0.3s;max-width:320px;line-height:1.4;
    `;
    document.body.appendChild(toast);
  }
  const colors = {
    success: 'linear-gradient(135deg,#10B981,#059669)',
    error: 'linear-gradient(135deg,#EF4444,#DC2626)',
    warning: 'linear-gradient(135deg,#F59E0B,#D97706)',
    info: 'linear-gradient(135deg,#06B6D4,#0891B2)',
  };
  toast.style.background = colors[type] || colors.success;
  toast.style.color = 'white';
  toast.textContent = msg;
  toast.style.display = 'block';
  toast.style.opacity = '1';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.style.display = 'none', 300); }, 3500);
}

// Format date in Bengali
function formatDateBn(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-BD', { year: 'numeric', month: 'short', day: 'numeric' });
}