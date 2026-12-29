import useAuthStore from '../store/authStore';

const SSO_BASE_URL = String(import.meta.env.VITE_VSK_SSO_URL || '').trim().replace(/\/+$/, '');
const SSO_CLIENT_ID = String(import.meta.env.VITE_VSK_SSO_CLIENT_ID || '').trim();
const REDIRECT_URI = String(import.meta.env.VITE_VSK_SSO_REDIRECT_URI || '').trim()
  || (typeof window !== 'undefined' ? `${window.location.origin}/vtp/` : '');
const STATE_KEY = 'vskSsoState';
// Set once per browser tab session so a visitor with no VSK sign-in is asked at most once, never in a loop.
const AUTO_TRIED_KEY = 'vskSsoAutoTried';
const LOCAL_API_URL = String(import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').trim().replace(/\/+$/, '');

export const isVskSsoConfigured = Boolean(SSO_BASE_URL && SSO_CLIENT_ID && REDIRECT_URI);

const getLocalRole = (role) => ({
  headmaster: 'principal',
  principal: 'principal',
  vocational_teacher_provider: 'vtp',
  vtp: 'vtp',
  admin: 'admin',
  super_admin: 'admin',
  deo: 'deo',
}[String(role || '').trim().toLowerCase()] || String(role || '').trim().toLowerCase());

const createState = () => {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  const values = new Uint32Array(4);
  window.crypto.getRandomValues(values);
  return Array.from(values, (value) => value.toString(16)).join('');
};

const makeSsoUrl = (action, params = {}) => {
  const url = new URL(`${SSO_BASE_URL}/auth/sso/${action}`);
  url.searchParams.set('client_id', SSO_CLIENT_ID);
  url.searchParams.set('redirect_uri', REDIRECT_URI);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  return url.toString();
};

export const beginVskSsoLogin = () => {
  if (!isVskSsoConfigured) {
    useAuthStore.getState().setSsoStatus('ready', 'SSO is not configured for this environment.');
    return;
  }

  const state = createState();
  window.sessionStorage.setItem(STATE_KEY, state);
  useAuthStore.getState().setSsoStatus('pending');
  window.location.assign(makeSsoUrl('authorize', { state }));
};

export const getVskSsoLogoutUrl = () => (
  isVskSsoConfigured ? makeSsoUrl('logout') : null
);

export const getVskSsoBindUrl = (code) => (
  isVskSsoConfigured && code ? makeSsoUrl('bind', { code }) : null
);

const cleanCallbackUrl = () => {
  window.history.replaceState(window.history.state, document.title, `${window.location.pathname}${window.location.hash}`);
};

const toLoggedInUser = (result) => {
  const payload = result?.data;
  const user = payload?.user;
  const accessToken = payload?.tokens?.access_token;
  const refreshToken = payload?.tokens?.refresh_token;
  if (!result?.status || !user || !accessToken || !refreshToken) {
    throw new Error(result?.message || 'The portal could not create an SSO session.');
  }

  const role = getLocalRole(user.role);
  return {
    ...user,
    ...(payload.headmaster_details || {}),
    ...(payload.deo_details || {}),
    role,
    auth_method: 'sso',
    access_token: accessToken,
    refresh_token: refreshToken,
  };
};

const exchangeCode = async (code) => {
  const response = await fetch(`${LOCAL_API_URL}/auth/sso`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.message || 'SSO sign-in failed.');
    error.status = response.status;
    error.code = result.code;
    throw error;
  }
  useAuthStore.getState().login(toLoggedInUser(result));
};

const handleSsoCallback = async () => {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const idpError = params.get('error');
  if (!code && !idpError) return false;

  const expectedState = window.sessionStorage.getItem(STATE_KEY);
  const returnedState = params.get('state');
  window.sessionStorage.removeItem(STATE_KEY);
  cleanCallbackUrl();

  if (!expectedState || !returnedState || expectedState !== returnedState) {
    throw new Error('SSO response could not be verified. Please try again.');
  }
  if (idpError) {
    // The browser has no VSK sign-in: show the normal login form, no message.
    if (idpError === 'login_required') return false;
    throw new Error('VSK SSO could not sign you in. Please try again.');
  }

  await exchangeCode(code);
  return true;
};

export const startVskSsoBootstrap = async () => {
  const store = useAuthStore.getState();
  // Vocational Trainers use their own login page (/vt/login), not VSK SSO.
  const isVtPage = /^\/vtp\/vt(\/|$)/.test(window.location.pathname);
  if (store.user?.auth_method === 'sso' || store.role === 'vtp' || store.role === 'vt' || isVtPage) {
    store.setSsoStatus('ready');
    return;
  }

  const params = new URLSearchParams(window.location.search);
  if (!params.has('code') && !params.has('error')) {
    // Not signed in here: pick up a VSK sign-in this browser already has (attendance dashboard or any
    // other VSK portal). The IdP answers with ?code=... or ?error=login_required.
    if (isVskSsoConfigured && !store.isAuthenticated && !window.sessionStorage.getItem(AUTO_TRIED_KEY)) {
      window.sessionStorage.setItem(AUTO_TRIED_KEY, '1');
      beginVskSsoLogin();
      return;
    }
    store.setSsoStatus('ready');
    return;
  }
  if (!isVskSsoConfigured) {
    cleanCallbackUrl();
    store.setSsoStatus('ready', 'SSO is not configured for this environment.');
    return;
  }

  store.setSsoStatus('pending');
  try {
    await handleSsoCallback();
    store.setSsoStatus('ready');
  } catch (error) {
    store.setSsoStatus('ready', error.message || 'SSO sign-in failed. Please try again.');
  }
};
