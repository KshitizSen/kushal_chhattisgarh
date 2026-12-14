import { create } from 'zustand';

const SSO_ONLY_ROLES = new Set(['admin', 'principal', 'deo', 'super_admin']);

// ─── Helper: hydrate from localStorage synchronously ───
const getInitialState = () => {
  try {
    const token = localStorage.getItem('authToken');
    const rawUser = localStorage.getItem('userData');
    const userData = rawUser ? JSON.parse(rawUser) : null;
    const hasValidToken = token && token !== 'undefined' && token !== 'null' && token !== 'demo-token';
    if (hasValidToken && userData) {
      if (SSO_ONLY_ROLES.has(userData.role) && userData.auth_method !== 'sso') {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        return { isAuthenticated: false, user: null, role: null, token: null, initialized: true };
      }
      return { isAuthenticated: true, user: userData, role: userData.role, token, initialized: true };
    }
  } catch {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
  }

  return { isAuthenticated: false, user: null, role: null, token: null, initialized: true };
};

const useAuthStore = create((set) => ({
  ...getInitialState(),
  ssoStatus: 'idle',
  ssoError: '',

  setSsoStatus: (ssoStatus, ssoError = '') => set({ ssoStatus, ssoError }),

  login: (userData) => {
    // Prefer the JWT stored in userData.access_token
    const authToken = userData.access_token;
    set({
      isAuthenticated: true,
      user: userData,
      role: userData.role,
      token: authToken,
      initialized: true,
      ssoStatus: 'ready',
      ssoError: '',
    });
    localStorage.setItem('authToken', authToken);
    localStorage.setItem('userData', JSON.stringify(userData));
  },

  logout: () => {
    set({
      isAuthenticated: false,
      user: null,
      role: null,
      token: null,
      initialized: true,
      ssoStatus: 'ready',
    });
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
  },

  // Kept for backward compatibility but now a no-op (state is hydrated synchronously)
  initialize: () => {},
}));

export default useAuthStore;
