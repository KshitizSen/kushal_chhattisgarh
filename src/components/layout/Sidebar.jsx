import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  School,
  BookOpen,
  Settings,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Home,
  LogOut,
  Building2,
  UserCheck,
  CalendarCheck,
  Clock3,
  Briefcase,
  FileText,
  CheckCircle,
  MapPinCheck,
  CircleHelp,
  Play,
  CalendarDays,
  CalendarOff,
  ClipboardPen,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import useLogout from '../../hooks/useLogout';

const normalizePath = (path) => {
  if (!path || path === '/') {
    return '/';
  }

  return path.replace(/\/+$/, '');
};

const isPathActive = (currentPath, itemPath) => {
  const normalizedCurrentPath = normalizePath(currentPath);
  const normalizedItemPath = normalizePath(itemPath);

  return (
    normalizedCurrentPath === normalizedItemPath ||
    normalizedCurrentPath.startsWith(`${normalizedItemPath}/`)
  );
};

/**
 * Sidebar navigation component with role-based menu items
 */
const Sidebar = ({ collapsed = false, onToggleCollapse, onClose }) => {
  const location = useLocation();
  const { user } = useAuth();
  const signOut = useLogout();
  const dashboardPath = user?.role ? `/${user.role}/dashboard` : '/';
  const guideRole = user?.role === 'vocational_teacher_provider' ? 'vtp' : user?.role === 'vt' ? null : user?.role; // No guide page for VT
  const guidePath = guideRole ? `/${guideRole}/guide` : '/';

  // Role-specific navigation items
  const getNavSections = () => {
    const commonItems = [
      {
        title: 'Workspace',
        items: [{ path: dashboardPath, label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" /> }],
      },
    ];

    const adminItems = [
      {
        title: 'Control Center',
        items: [
          { path: dashboardPath, label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
          { path: '/admin/attendance-status', label: 'Attendance Status', icon: <CalendarCheck className="h-5 w-5" /> },
          { path: '/admin/daily-attendance', label: 'Daily Check-In/Out', icon: <Clock3 className="h-5 w-5" /> },
          // { path: '/admin/manage-users', label: 'Manage Users', icon: <Users className="h-5 w-5" /> },
          { path: '/admin/manage-schools', label: 'Schools List', icon: <School className="h-5 w-5" /> },
          { path: '/admin/manage-vtp', label: 'Manage VTP', icon: <Building2 className="h-5 w-5" /> },
          { path: '/admin/manage-deo', label: 'Manage DEO', icon: <UserCheck className="h-5 w-5" /> },
          { path: '/admin/trades', label: 'Trades List', icon: <BookOpen className="h-5 w-5" /> },
          { path: '/admin/vt-updation-approval', label: 'VT Update Approvals', icon: <MapPinCheck className="h-5 w-5" /> },
        ],
      },
      {
        title: 'Governance',
        items: [
          // { path: '/admin/roles', label: 'Role & Permission', icon: <Shield className="h-5 w-5" /> },
          // { path: '/admin/reports', label: 'Reports', icon: <BarChart3 className="h-5 w-5" /> },
          // { path: '/admin/settings', label: 'Settings', icon: <Settings className="h-5 w-5" /> },
        ],
      },
    ];

    const vtpItems = [
      {
        title: 'Overview',
        items: [
          { path: '/vtp/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
          { path: '/vtp/attendance-status', label: 'Attendance Status', icon: <CalendarCheck className="h-5 w-5" /> },
        ],
      },
      {
        title: 'Approvals',
        items: [
          { path: '/vtp/vt-list', label: "VT's List", icon: <Users className="h-5 w-5" /> },
          { path: '/vtp/schools', label: 'Schools List', icon: <School className="h-5 w-5" /> },
          { path: '/vtp/trades', label: 'Trades List', icon: <BookOpen className="h-5 w-5" /> },
          { path: '/vtp/vocational-training-requests', label: 'VT Requests', icon: <CheckCircle className="h-5 w-5" /> },
        ],
      },
      {
        title: 'Reports',
        items: [
          { path: '/vtp/monthly-reports', label: 'Monthly Reports', icon: <FileText className="h-5 w-5" /> },
          { path: '/vtp/play-store', label: 'Play Store', icon: <Play className="h-5 w-5" /> },
        ],
      },
    ];

    const principalItems = [
      {
        title: 'Overview',
        items: [
          { path: dashboardPath, label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
          { path: '/principal/attendance-status', label: 'Attendance Status', icon: <CalendarCheck className="h-5 w-5" /> },
          { path: '/principal/vocational-training-requests', label: 'VT Requests', icon: <CheckCircle className="h-5 w-5" /> },
        ],
      },
      {
        title: 'Operations',
        items: [
          // { path: '/principal/staff-management', label: 'All Staff', icon: <Users className="h-5 w-5" /> },
          // { path: '/principal/activities', label: 'Activities', icon: <Briefcase className="h-5 w-5" /> },
          { path: '/principal/holidays', label: 'Holidays', icon: <School className="h-5 w-5" /> },
        ],
      },
      {
        title: 'Reports',
        items: [
          { path: '/principal/reports', label: 'Monthly Reports', icon: <FileText className="h-5 w-5" /> },
          { path: '/principal/play-store', label: 'Play Store', icon: <Play className="h-5 w-5" /> },
        ],
      },
    ];

    const deoItems = [
      {
        title: 'Overview',
        items: [
          { path: dashboardPath, label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
          { path: '/deo/attendance-status', label: 'Attendance Status', icon: <CalendarCheck className="h-5 w-5" /> },
          { path: '/deo/vtps', label: "VTP's", icon: <Building2 className="h-5 w-5" /> },
          { path: '/deo/vt-schools', label: 'VT School', icon: <School className="h-5 w-5" /> },
          { path: '/deo/vt-teachers', label: 'VT Details', icon: <Users className="h-5 w-5" /> },
        ],
      },
      {
        title: 'Reports',
        items: [
          { path: '/deo/monthly-reports', label: 'Monthly Reports', icon: <FileText className="h-5 w-5" /> },
        ],
      },
    ];

    const vtItems = [
      {
        title: 'Overview',
        items: [
          { path: '/vt/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
          { path: '/vt/daily-report', label: 'Daily Report', icon: <Clock3 className="h-5 w-5" /> },
          { path: '/vt/calendar', label: 'Calendar', icon: <CalendarDays className="h-5 w-5" /> },
        ],
      },
      {
        title: 'Requests',
        items: [
          { path: '/vt/leave', label: 'Leave', icon: <CalendarOff className="h-5 w-5" /> },
          { path: '/vt/on-duty', label: 'On Duty', icon: <Briefcase className="h-5 w-5" /> },
          { path: '/vt/regularization', label: 'Request Form', icon: <ClipboardPen className="h-5 w-5" /> },
        ],
      },
      {
        title: 'Account',
        items: [
          { path: '/vt/profile', label: 'Profile', icon: <UserRound className="h-5 w-5" /> },
        ],
      },
    ];

    switch (user?.role) {
      case 'vt':
        return vtItems;
      case 'admin':
        return adminItems;
      case 'vtp':
        return vtpItems;
      case 'principal':
        return principalItems;
      case 'deo':
        return deoItems;
      default:
        return commonItems;
    }
  };

  const handleLogout = () => {
    onClose?.();
    signOut();
  };

  return (
    <aside
      className="relative flex h-full flex-col border-r border-gray-200 bg-white text-gray-900 dark:border-gray-800 dark:bg-gray-900 dark:text-white"
    >
      <div className="px-2.5 py-3">
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-start gap-2 px-2'}`}>
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
            <img
              src="/vtp_icon.jpeg"
              alt="Logo"
              className="h-12 w-14 object-contain drop-shadow-sm"
            />
            {!collapsed && (
              <div>
                <h1 className="font-heading text-xl font-bold text-gray-900 dark:text-white">Kushal Panel</h1>
              </div>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={onToggleCollapse}
        className="absolute -right-3.5 top-[4.25rem] z-50 hidden rounded-full border border-gray-200 bg-white p-1.5 text-gray-500 shadow-md transition hover:bg-gray-50 hover:text-gray-900 lg:inline-flex dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>

      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-2">
        {getNavSections().map((section) => (
          <div key={section.title}>
            <ul className="space-y-1">
              {section.items.map((item) => {
                const isActive = isPathActive(location.pathname, item.path);

                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      onClick={onClose}
                      title={collapsed ? item.label : undefined}
                      className={() =>
                        `flex items-center rounded-lg px-3 py-2.5 transition-colors ${collapsed ? 'justify-center' : 'gap-3.5'
                        } ${isActive
                          ? 'bg-primary-100 font-semibold text-primary-700 dark:bg-primary-900/40 dark:text-primary-300'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white'
                        }`
                      }
                    >
                      <span className="shrink-0">{item.icon}</span>
                      {!collapsed && (
                        <div className="min-w-0 flex-1">
                          <span className={`block truncate ${isActive ? '' : 'font-medium'}`}>{item.label}</span>
                        </div>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mx-3 border-t border-gray-200 py-2.5 dark:border-gray-800">
        {guideRole && (
          <div className="mb-1">
            <NavLink
              to={guidePath}
              onClick={onClose}
              title={collapsed ? 'User Guide' : undefined}
              className={() => `flex items-center rounded-lg px-3 py-2.5 transition-colors ${collapsed ? 'justify-center' : 'gap-3.5'} ${isPathActive(location.pathname, guidePath) ? 'bg-primary-100 font-semibold text-primary-700 dark:bg-primary-900/40 dark:text-primary-300' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white'}`}
            >
              <CircleHelp className="h-5 w-5" />
              {!collapsed && <span className="font-medium">User Guide</span>}
            </NavLink>
          </div>
        )}
        <button
          onClick={handleLogout}
          title={collapsed ? 'Logout' : undefined}
          className={`flex w-full items-center rounded-lg px-3 py-2.5 text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white ${collapsed ? 'justify-center' : 'gap-3.5'
            }`}
        >
          <LogOut className="h-5 w-5" />
          {!collapsed && <span className="font-medium">Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
