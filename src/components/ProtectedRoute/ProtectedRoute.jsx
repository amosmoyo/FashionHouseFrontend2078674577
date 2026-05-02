import { useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, roleToLoginPath } from '../../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, expiration, role, logout } = useAuth();
  const lastRoleRef = useRef(role);
  if (role) lastRoleRef.current = role;

  if (!isAuthenticated) {
    // Use last known role so logout() navigate isn't overridden with /login
    return <Navigate to={roleToLoginPath(lastRoleRef.current)} replace />;
  }

  if (expiration && Date.now() >= new Date(expiration).getTime()) {
    logout(role);
    return <Navigate to={roleToLoginPath(lastRoleRef.current)} replace />;
  }

  return children;
};

export default ProtectedRoute;
