import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import AdminRoutes from './AdminRoutes';
import VTPRoutes from './VTPRoutes';
import PrincipalRoutes from './PrincipalRoutes';
import DEORoutes from './DEORoutes';
import VTRoutes from './VTRoutes';
import VtLogin from '../pages/vt/Login';
import VtRegister from '../pages/vt/Register';
import ProtectedRoute from './ProtectedRoute';
import useAuthStore from '../store/authStore';

const AppRouter = () => {
  const { isAuthenticated, role, initialized, ssoStatus } = useAuthStore();

  // Don't render routes until store is hydrated from localStorage
  if (!initialized) return null;

  if (ssoStatus === 'pending') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-950 px-4 text-white">
        <div className="text-center" role="status" aria-live="polite">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-violet-400" />
          <p className="text-sm font-medium text-white/80">Signing you in with VSK SSO…</p>
        </div>
      </div>
    );
  }

  return (
    
      <Routes>
        {/* Public Routes – redirect to dashboard if already logged in */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to={`/${role}/dashboard`} replace /> : <Login />}
        />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          path="/vt/login"
          element={isAuthenticated ? <Navigate to={`/${role}/dashboard`} replace /> : <VtLogin />}
        />
        <Route
          path="/vt/register"
          element={isAuthenticated ? <Navigate to={`/${role}/dashboard`} replace /> : <VtRegister />}
        />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to={role ? `/${role}/dashboard` : '/login'} replace />} />
          <Route path="admin/*" element={<AdminRoutes />} />
          <Route path="vtp/*" element={<VTPRoutes />} />
          <Route path="principal/*" element={<PrincipalRoutes />} />
          <Route path="deo/*" element={<DEORoutes />} />
          <Route path="vt/*" element={<VTRoutes />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Route>

        {/* Catch-all route */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    
  );
};

export default AppRouter;
