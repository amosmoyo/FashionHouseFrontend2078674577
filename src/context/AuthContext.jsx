import { createContext, useContext, useReducer, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi, setUnauthorizedHandler } from '../services/api';

const IDLE_TIMEOUT_MS = 3 * 60 * 1000;
const REFRESH_BEFORE_EXPIRY_MS = 60 * 1000;

export const STORAGE_KEYS = {
  token: 'kuluu_token',
  role: 'kuluu_role',
  user: 'kuluu_user',
  refreshToken: 'kuluu_refresh_token',
  expiration: 'kuluu_expiration',
};

export function roleToLoginPath(role) {
  const r = role?.toLowerCase();
  if (r === 'admin') return '/admin-login';
  if (r === 'seller' || r === 'owner') return '/seller-login';
  return '/login';
}

/* ── JWT helpers ── */
function decodePayload(token) {
  try { return JSON.parse(atob(token.split('.')[1])); }
  catch { return null; }
}

export function decodeJwtRole(token) {
  const p = decodePayload(token);
  if (!p) return null;
  return p['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || p.role || null;
}

function decodeJwtFirstName(token) {
  const p = decodePayload(token);
  if (!p) return null;
  return p.firstName || p.given_name || p.name || null;
}

function getExpiryMs(expiration) {
  if (!expiration) return null;
  return new Date(expiration).getTime() - Date.now();
}

function isTokenExpired(expiration) {
  if (!expiration) return true;
  return Date.now() >= new Date(expiration).getTime();
}

/* ── Storage ── */
function persistSession({ token, role, user, refreshToken, expiration }) {
  localStorage.setItem(STORAGE_KEYS.token, token);
  localStorage.setItem(STORAGE_KEYS.role, role);
  localStorage.setItem(STORAGE_KEYS.user, user);
  if (refreshToken) localStorage.setItem(STORAGE_KEYS.refreshToken, refreshToken);
  if (expiration) localStorage.setItem(STORAGE_KEYS.expiration, expiration);
}

function clearSession() {
  Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
}

function loadInitialState() {
  const token = localStorage.getItem(STORAGE_KEYS.token);
  const expiration = localStorage.getItem(STORAGE_KEYS.expiration);
  if (!token || isTokenExpired(expiration)) {
    clearSession();
    return { token: null, role: null, user: null, refreshToken: null, expiration: null };
  }
  return {
    token,
    role: localStorage.getItem(STORAGE_KEYS.role),
    user: localStorage.getItem(STORAGE_KEYS.user),
    refreshToken: localStorage.getItem(STORAGE_KEYS.refreshToken),
    expiration,
  };
}

const IDLE_TRIGGER_EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'];

/* ── Reducer ── */
function makeInitialState() {
  return { ...loadInitialState(), loading: false };
}

function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_SUCCESS':
      return { ...state, loading: false, token: action.token, role: action.role, user: action.user, refreshToken: action.refreshToken, expiration: action.expiration };
    case 'AUTH_LOGOUT':
      return { token: null, role: null, user: null, refreshToken: null, expiration: null, loading: false };
    default:
      return state;
  }
}

/* ── Context ── */
const AuthContext = createContext(null);

/* ── Inner component: lives inside BrowserRouter so useNavigate works ── */
function NavigateSetter({ navigateRef }) {
  navigateRef.current = useNavigate();
  return null;
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, null, makeInitialState);

  const refreshTimerRef = useRef(null);
  const idleTimerRef = useRef(null);
  const navigateRef = useRef(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  /* ── Clear auth state without navigating (used for isFirstLogin flow) ── */
  const clearAuth = useCallback(() => {
    clearTimeout(refreshTimerRef.current);
    clearTimeout(idleTimerRef.current);
    clearSession();
    dispatch({ type: 'AUTH_LOGOUT' });
  }, []);

  /* ── Logout — reads from stateRef so it never goes stale ── */
  const logout = useCallback(async (role) => {
    clearTimeout(refreshTimerRef.current);
    clearTimeout(idleTimerRef.current);

    const { token, refreshToken, role: stateRole } = stateRef.current;
    const resolvedRole = role || stateRole;

    if (token && refreshToken) authApi.revokeToken({ token, refreshToken });

    if (navigateRef.current) {
      navigateRef.current(roleToLoginPath(resolvedRole), { replace: true });
    }

    clearSession();
    dispatch({ type: 'AUTH_LOGOUT' });
  }, []); // no deps — always reads fresh state via stateRef

  useEffect(() => {
    setUnauthorizedHandler(() => logout());
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  /* ── Refresh — reads from stateRef ── */
  const attemptRefresh = useCallback(async () => {
    const { token, refreshToken, user: currentUser } = stateRef.current;
    if (!token || !refreshToken) { logout(); return; }

    const result = await authApi.refreshToken({ token, refreshToken });
    if (!result.success) { logout(); return; }

    const role = decodeJwtRole(result.token);
    const user = decodeJwtFirstName(result.token) || currentUser;
    persistSession({ token: result.token, role, user, refreshToken: result.refreshToken, expiration: result.expiration });
    dispatch({ type: 'AUTH_SUCCESS', token: result.token, role, user, refreshToken: result.refreshToken, expiration: result.expiration });
  }, [logout]);

  /* ── Refresh timer ── */
  const scheduleRefresh = useCallback((expiration) => {
    clearTimeout(refreshTimerRef.current);
    const expiryMs = getExpiryMs(expiration);
    if (expiryMs === null) return;
    const ms = expiryMs - REFRESH_BEFORE_EXPIRY_MS;
    if (ms <= 0) { attemptRefresh(); return; }
    refreshTimerRef.current = setTimeout(attemptRefresh, ms);
  }, [attemptRefresh]);

  /* ── Idle timer ── */
  const resetIdleTimer = useCallback(() => {
    clearTimeout(idleTimerRef.current);
    if (!stateRef.current.token) return;
    idleTimerRef.current = setTimeout(() => {
      const role = stateRef.current.role || localStorage.getItem(STORAGE_KEYS.role);
logout(role);
    }, IDLE_TIMEOUT_MS);
  }, [logout]); // stable — reads role from stateRef at fire time

  useEffect(() => {
    if (!state.token) return;
    IDLE_TRIGGER_EVENTS.forEach(e => window.addEventListener(e, resetIdleTimer, { passive: true }));
    resetIdleTimer();
    return () => {
      IDLE_TRIGGER_EVENTS.forEach(e => window.removeEventListener(e, resetIdleTimer));
      clearTimeout(idleTimerRef.current);
    };
  }, [state.token, resetIdleTimer]);

  useEffect(() => {
    if (!state.token || !state.expiration) return;
    scheduleRefresh(state.expiration);
    return () => clearTimeout(refreshTimerRef.current);
  }, [state.token, state.expiration, scheduleRefresh]);

  /* ── Login ── */
  const login = useCallback(function login(token, firstName, extras = {}) {
    const role = decodeJwtRole(token);
    const user = firstName || decodeJwtFirstName(token) || 'there';
    const { refreshToken = null, expiration = null } = extras;
    persistSession({ token, role, user, refreshToken, expiration });
    dispatch({ type: 'AUTH_SUCCESS', token, role, user, refreshToken, expiration });
  }, []);

  const isAuthenticated = !!state.token;

  return (
    <AuthContext.Provider value={{ ...state, isAuthenticated, login, logout, clearAuth }}>
      <NavigateSetter navigateRef={navigateRef} />
      {children}
    </AuthContext.Provider>
  );
}

const AUTH_FALLBACK = { token: null, role: null, user: null, refreshToken: null, expiration: null, isAuthenticated: false, loading: false, login: () => {}, logout: () => {}, clearAuth: () => {} };

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    if (import.meta.env.DEV) console.warn('useAuth: called outside AuthProvider — returning safe fallback');
    return AUTH_FALLBACK;
  }
  return ctx;
}
