import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// Create axios instance with default config
const api = axios.create({
  baseURL: API,
  withCredentials: true
});

// Auth helper
const getAuthHeaders = () => {
  const token = localStorage.getItem('freestays_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Destinations API
export const destinationsApi = {
  search: (query) => api.get(`/destinations/search?q=${encodeURIComponent(query)}`),
};

// Hotels API
export const hotelsApi = {
  search: (params) => api.post('/hotels/search', params),
  getById: (hotelId, params) => api.get(`/hotels/${hotelId}`, { params }),
  getLastMinute: () => api.get('/hotels/last-minute'),
};

// Bookings API
export const bookingsApi = {
  create: (data) => api.post('/bookings', data, { headers: getAuthHeaders() }),
  getMyBookings: () => api.get('/bookings', { headers: getAuthHeaders() }),
  getById: (bookingId) => api.get(`/bookings/${bookingId}`, { headers: getAuthHeaders() }),
  createCheckoutSession: (bookingId) => api.post('/bookings/create-checkout-session', { booking_id: bookingId }, { headers: getAuthHeaders() }),
};

// Pass Codes API
export const passCodesApi = {
  validate: (code) => api.post('/pass-code/validate', { pass_code: code }),
  getMine: () => api.get('/pass-code/mine', { headers: getAuthHeaders() }),
  getPricing: () => api.get('/pass/pricing'),
};

// Auth API
export const authApi = {
  getGoogleAuthUrl: () => api.get('/auth/google'),
  getCurrentUser: () => api.get('/auth/me', { headers: getAuthHeaders() }),
  logout: () => {
    localStorage.removeItem('freestays_token');
    localStorage.removeItem('freestays_user');
  }
};

// Admin API
export const adminApi = {
  login: (email, password) => api.post('/admin/login', { email, password }),
  getSettings: (token) => api.get('/admin/settings', { headers: { Authorization: `Bearer ${token}` } }),
  updateSettings: (token, settings) => api.put('/admin/settings', settings, { headers: { Authorization: `Bearer ${token}` } }),
  getStats: (token) => api.get('/admin/stats', { headers: { Authorization: `Bearer ${token}` } }),
  getBookings: (token) => api.get('/admin/bookings', { headers: { Authorization: `Bearer ${token}` } }),
  getUsers: (token) => api.get('/admin/users', { headers: { Authorization: `Bearer ${token}` } }),
  getPassCodes: (token) => api.get('/admin/pass-codes', { headers: { Authorization: `Bearer ${token}` } }),
  generatePassCodes: (token, passType, quantity) => api.post('/admin/pass-codes/generate', { pass_type: passType, quantity }, { headers: { Authorization: `Bearer ${token}` } }),
  validatePassCode: (token, code) => api.post(`/admin/pass-codes/validate?code=${code}`, {}, { headers: { Authorization: `Bearer ${token}` } }),
  deletePassCode: (token, code) => api.delete(`/admin/pass-codes/${code}`, { headers: { Authorization: `Bearer ${token}` } }),
  sendTestEmail: (token, email) => api.post('/admin/email/test', { email }, { headers: { Authorization: `Bearer ${token}` } }),
  resendBookingEmail: (token, bookingId) => api.post(`/admin/email/resend/${bookingId}`, {}, { headers: { Authorization: `Bearer ${token}` } }),
};

export default api;
