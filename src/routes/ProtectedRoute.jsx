import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const location = useLocation();
  const { isAuthenticated, role, initialized } = useAuthStore();

  // Wait until the store has hydrated from localStorage before deciding
  if (!initialized) {
    return null; // or a spinner
  }

  if (!isAuthenticated) {
    const loginPath = /^\/vt(\/|$)/.test(location.pathname) ? '/vt/login' : '/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
