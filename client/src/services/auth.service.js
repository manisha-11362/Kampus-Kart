import api from './api';

const signup = (data) => api.post('/auth/signup', data);

const verifyOtp = (data) => api.post('/auth/verify-otp', data);

const login = (data) => api.post('/auth/login', data);

const forgotPassword = (data) => api.post('/auth/forgot-password', data);

const resetPassword = (data) => api.post('/auth/reset-password', data);

const logout = () => api.post('/auth/logout');

const refresh = () => api.post('/auth/refresh');

export default {
  signup,
  verifyOtp,
  login,
  forgotPassword,
  resetPassword,
  logout,
  refresh,
};