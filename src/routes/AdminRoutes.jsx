import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '../pages/admin/Dashboard';
import ManageUsers from '../pages/admin/ManageUsers';
import ManageSchools from '../pages/admin/ManageSchools';
import ManageVTP from '../pages/admin/ManageVTP';
import ManageDEO from '../pages/admin/ManageDEO';
import Reports from '../pages/admin/Reports';
import Settings from '../pages/admin/Settings';
import ManageRoles from '../pages/admin/ManageRoles';
import AttendanceStatusHub from '../pages/admin/AttendanceStatusHub';
import DailyAttendance from '../pages/admin/DailyAttendance';
import TradesList from '../pages/admin/TradesList';
import VtUpdationApproval from '../pages/admin/VtUpdationApproval';
import ProtectedRoute from './ProtectedRoute';
import UserGuide from '../pages/common/UserGuide';

const AdminRoutes = () => {
  const allowedRoles = ['admin', 'super_admin'];

  return (
    <Routes>
      <Route
        path="guide"
        element={<ProtectedRoute allowedRoles={allowedRoles}><UserGuide /></ProtectedRoute>}
      />
      <Route 
        path="dashboard" 
        element={
          <ProtectedRoute allowedRoles={allowedRoles}>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="manage-users" 
        element={
          <ProtectedRoute allowedRoles={allowedRoles}>
            <ManageUsers />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="manage-schools" 
        element={
          <ProtectedRoute allowedRoles={allowedRoles}>
            <ManageSchools />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="manage-vtp" 
        element={
          <ProtectedRoute allowedRoles={allowedRoles}>
            <ManageVTP />
          </ProtectedRoute>
        } 
      />
      <Route
        path="attendance-status"
        element={
          <ProtectedRoute allowedRoles={allowedRoles}>
            <AttendanceStatusHub />
          </ProtectedRoute>
        }
      />
      <Route
        path="daily-attendance"
        element={<ProtectedRoute allowedRoles={allowedRoles}><DailyAttendance /></ProtectedRoute>}
      />
      <Route 
        path="manage-deo" 
        element={
          <ProtectedRoute allowedRoles={allowedRoles}>
            <ManageDEO />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="vocational-training-approval-tracking"
        element={
          <Navigate to="/admin/attendance-status?view=all-vts" replace />
        } 
      />
      <Route
        path="vt-updation-approval"
        element={<ProtectedRoute allowedRoles={allowedRoles}><VtUpdationApproval /></ProtectedRoute>}
      />
      <Route
        path="trades"
        element={
          <ProtectedRoute allowedRoles={allowedRoles}>
            <TradesList />
          </ProtectedRoute>
        }
      />
      <Route
        path="attendance-tracking"
        element={<Navigate to="/admin/attendance-status?view=all-vts" replace />}
      />
      <Route 
        path="roles" 
        element={
          <ProtectedRoute allowedRoles={allowedRoles}>
            <ManageRoles />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="reports" 
        element={
          <ProtectedRoute allowedRoles={allowedRoles}>
            <Reports />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="settings/*" 
        element={
          <ProtectedRoute allowedRoles={allowedRoles}>
            <Settings />
          </ProtectedRoute>
        } 
      />
      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
  );
};

export default AdminRoutes;
