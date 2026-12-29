import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AttendanceCalendar from '../pages/vt/AttendanceCalendar';
import DailyReport from '../pages/vt/DailyReport';
import Dashboard from '../pages/vt/Dashboard';
import Leave from '../pages/vt/Leave';
import OnDuty from '../pages/vt/OnDuty';
import Profile from '../pages/vt/Profile';
import Regularization from '../pages/vt/Regularization';

const VTRoutes = () => (
  <ProtectedRoute allowedRoles={['vt']}>
    <Routes>
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="daily-report" element={<DailyReport />} />
      <Route path="calendar" element={<AttendanceCalendar />} />
      <Route path="leave" element={<Leave />} />
      <Route path="on-duty" element={<OnDuty />} />
      <Route path="regularization" element={<Regularization />} />
      <Route path="profile" element={<Profile />} />
      <Route path="*" element={<Navigate to="/vt/dashboard" replace />} />
    </Routes>
  </ProtectedRoute>
);

export default VTRoutes;
