import { createContext, useContext, useReducer } from 'react';

function decodeJwtRole(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return (
      payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
      payload.role ||
      null
    );
  } catch {
    return null;
  }
}

function decodeJwtFirstName(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.firstName || payload.given_name || payload.name || null;
  } catch {
    return null;
  }
}

const initialState = {
  token: localStorage.getItem('kuluu_token') || null,
  role: localStorage.getItem('kuluu_role') || null,
  user: localStorage.getItem('kuluu_user') || null,
  loading: false,
  error: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_LOADING':
      return { ...state, loading: true, error: null };
    case 'AUTH_SUCCESS':
      return { ...state, loading: false, error: null, token: action.token, role: action.role, user: action.user };
    case 'AUTH_ERROR':
      return { ...state, loading: false, error: action.error };
    case 'AUTH_LOGOUT':
      return { ...initialState, token: null, role: null, user: null };
    default:
      return state;
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  function login(token, firstName) {
    const role = decodeJwtRole(token);
    const user = firstName || decodeJwtFirstName(token) || 'there';
    localStorage.setItem('kuluu_token', token);
    localStorage.setItem('kuluu_role', role);
    localStorage.setItem('kuluu_user', user);
    dispatch({ type: 'AUTH_SUCCESS', token, role, user });
  }

  function logout() {
    localStorage.removeItem('kuluu_token');
    localStorage.removeItem('kuluu_role');
    localStorage.removeItem('kuluu_user');
    dispatch({ type: 'AUTH_LOGOUT' });
  }

  const isAuthenticated = !!state.token;

  return (
    <AuthContext.Provider value={{ ...state, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
