import { create } from 'zustand';

const useAuthStore = create((set) => ({
  user: null,
  accessToken: localStorage.getItem('kk-access-token') || null,
  isAuthenticated: !!localStorage.getItem('kk-access-token'),

  setAuth: (user, accessToken) => {
    localStorage.setItem('kk-access-token', accessToken);
    set({ user, accessToken, isAuthenticated: true });
  },

  clearAuth: () => {
    localStorage.removeItem('kk-access-token');
    set({ user: null, accessToken: null, isAuthenticated: false });
  },

  setUser: (user) => set({ user }),
}));

export default useAuthStore;