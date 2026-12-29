const pageMetadata = [
  { path: '/admin/guide', title: 'Admin User Guide', description: 'Admin login ke available modules aur working steps.' },
  { path: '/admin/attendance-status', title: 'Attendance Status', description: 'Monitor live attendance and VT report approval tracking.' },
  { path: '/admin/daily-attendance', title: 'Daily Check-In/Out', description: 'Review daily check-in and check-out times for vocational teachers.' },
  { path: '/admin/manage-schools', title: 'Manage Schools', description: 'View and manage VT-enabled schools.' },
  { path: '/admin/manage-vtp', title: 'Manage VTP Providers', description: 'Vocational coordinator and provider master list.' },
  { path: '/admin/manage-deo', title: 'Manage DEO', description: 'District education officer master list.' },
  { path: '/admin/manage-users', title: 'Manage Users', description: 'Manage system users and access.' },
  { path: '/admin/trades', title: 'Trades List', description: 'Unique vocational trades and mapped providers.' },
  { path: '/admin/vt-updation-approval', title: 'VT Update Approvals', description: 'Review VT district, block and school mapping change requests.' },
  { path: '/admin/roles', title: 'Role & Permission', description: 'Configure roles and their system permissions.' },
  { path: '/admin/reports', title: 'Reports & Analytics', description: 'Review system reports and performance insights.' },
  { path: '/admin/settings', title: 'Settings', description: 'Manage application preferences and configuration.' },
  { path: '/admin/dashboard', title: 'Admin Dashboard', description: ({ user }) => `Welcome back, ${user?.name || 'Admin'}. Here's what's happening with your system today.` },

  { path: '/vtp/guide', title: 'VTP User Guide', description: 'VTP login ke available modules aur working steps.' },
  { path: '/vtp/vocational-training-requests', title: 'VT Requests', description: 'Manage and approve On Duty and regularization requests.' },
  { path: '/vtp/attendance-status', title: 'Attendance Status', description: 'Live current-day status of vocational teachers mapped to your VTP.' },
  { path: '/vtp/device-change-requests', title: 'Device Change Requests', description: 'Approve or reject VT mobile device changes.' },
  { path: '/vtp/monthly-reports', title: 'Monthly VT Status Reports', description: 'Final approval of monthly VT reports across your VTP.' },
  { path: '/vtp/leave-management', title: 'VT Leave Management', description: "Review and approve your organization's teacher leave requests." },
  { path: '/vtp/vt-approvals', title: 'Registration Approvals', description: 'Review vocational teacher registration requests.' },
  { path: '/vtp/vt-list', title: "VT's List", description: 'Manage VT staff mapped to your VTP organization.' },
  { path: '/vtp/schools', title: 'Schools List', description: 'Schools mapped to your VTP organization.' },
  { path: '/vtp/trades', title: 'Trades List', description: 'Unique trades mapped to your VTP organization.' },
  { path: '/vtp/dashboard', title: 'VTP Dashboard', description: 'Overview of schools, VT staff and trades mapped to your organization.' },
  { path: '/vtp/play-store', title: 'Play Store', description: 'Open or copy the Kushal CG mobile app Play Store link.' },

  { path: '/principal/guide', title: 'Principal User Guide', description: 'Principal login ke available modules aur working steps.' },
  { path: '/principal/attendance-status', title: 'Attendance Status', description: 'Monitor live and historical vocational teacher attendance.' },
  { path: '/principal/vocational-training-requests', title: 'VT Requests', description: 'Manage On Duty and regularization requests.' },
  { path: '/principal/device-change-requests', title: 'Device Change Requests', description: 'Approve or reject VT mobile device changes.' },
  { path: '/principal/teacher-approval', title: 'Registration Approvals', description: 'Review vocational teacher registration requests.' },
  { path: '/principal/school-overview', title: 'School Overview', description: 'View your school and vocational training summary.' },
  { path: '/principal/staff-management', title: 'Staff Management', description: 'Manage vocational staff associated with your school.' },
  // { path: '/principal/activities', title: 'Activities Management', description: 'Assign and track VT activities.' },
  { path: '/principal/leave-management', title: 'Leave Management', description: 'Review and manage vocational teacher leave requests.' },
  { path: '/principal/holidays', title: 'Holiday Management', description: 'Manage government and school-specific holidays.' },
  { path: '/principal/reports', title: 'Monthly VT Approval Reports', description: 'Review monthly attendance reports for your school.' },
  { path: '/principal/dashboard', title: 'Principal Dashboard', description: 'School-level overview of vocational training operations.' },
  { path: '/principal/play-store', title: 'Play Store', description: 'Open or copy the Kushal CG mobile app Play Store link.' },

  { path: '/deo/guide', title: 'DEO User Guide', description: 'DEO login ke available modules aur working steps.' },
  { path: '/deo/attendance-status', title: 'Attendance Status', description: 'Monitor live attendance and approve VT reports across your district.' },
  { path: '/deo/monthly-reports', title: 'Monthly VT Approval Reports', description: 'Review monthly vocational teacher reports in your district.' },
  { path: '/deo/vt-schools', title: 'VT Schools', description: 'View vocational training schools in your district.' },
  { path: '/deo/vt-teachers', title: 'VT Teachers', description: 'View vocational teachers in your district.' },
  { path: '/deo/vtps', title: 'VTP List', description: 'View vocational training providers in your district.' },
  { path: '/deo/dashboard', title: 'DEO Dashboard', description: 'District-level overview of vocational training operations.' },

  { path: '/vt/dashboard', title: 'Vocational Trainer Portal', description: "Today's attendance and requests." },
  { path: '/vt/daily-report', title: 'Daily Report', description: 'Day-wise check-in, check-out and working hours.' },
  { path: '/vt/calendar', title: 'Calendar', description: 'Month view of your attendance, leave and holidays.' },
  { path: '/vt/leave', title: 'Leave Applications', description: 'Apply for leave and track HM and VTP approval.' },
  { path: '/vt/on-duty', title: 'On Duty Requests', description: 'Apply for on duty and track HM and VTP approval.' },
  { path: '/vt/regularization', title: 'Regularization Form', description: 'Request correction of a missed attendance.' },
  { path: '/vt/profile', title: 'Profile', description: 'Your personal, school and trade details.' },
];

export const getPageMetadata = (pathname, user) => {
  const normalizedPath = (pathname || '/').replace(/\/+$/, '') || '/';
  const match = pageMetadata.find((item) => normalizedPath === item.path || normalizedPath.startsWith(`${item.path}/`));
  if (!match) return { title: 'Workspace', description: '' };
  return {
    title: match.title,
    description: typeof match.description === 'function' ? match.description({ user }) : match.description,
  };
};

export default pageMetadata;
