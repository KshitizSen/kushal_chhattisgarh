import { useAuth } from './useAuth';
import api from '../services/api';
import { getVskSsoLogoutUrl } from '../services/vskSso';

/** Signs the user out of the portal and, for SSO users, out of VSK as well. */
const useLogout = () => {
  const { user, logout } = useAuth();

  return async () => {
    if (user?.auth_method === 'sso') {
      try {
        await api.post('/auth/logout', { refresh_token: user.refresh_token });
      } catch {
        // Clear the local session and browser cookie even if token revocation is unavailable.
      }
      logout();
      const ssoLogoutUrl = getVskSsoLogoutUrl();
      if (ssoLogoutUrl) {
        window.location.assign(ssoLogoutUrl);
        return;
      }
      window.location.assign('/vtp/login');
      return;
    }
    logout();
  };
};

export default useLogout;
