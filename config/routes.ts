/**
 * Central registry of HRMS routes discovered during recon.
 * Used by POM and tests so URL changes only need to be updated here.
 */
export const Routes = {
  // Public
  login: '/',
  signup: '/signup',
  forgotPassword: '/forgot-password',

  // Admin
  adminDashboard: '/admin/dashboard',
  adminCelebration: '/admin/celebration',

  // Staff submodule
  staffOverview: '/staff',
  salaryOverview: '/staff-overview',
  salaryStructure: '/salary-structure',
  attendance: '/staff/attendance',
  deviceMonitoring: '/staff/attendance-monitoring',
  leavesPendingApproval: '/staff/leaves-pending-approval',
  permissionApprovals: '/staff/permission-pending-approval',
  punchApprovals: '/staff/punch-approvals',
  fineApprovals: '/staff/fine-approvals',
  loans: '/staff/loans',
  expenseClaims: '/staff/expense-claims',
  payslipRequests: '/staff/payslip-requests',
  exitFormalities: '/staff/exit-formalities',

  // Top-level modules with known routes
  payroll: '/payroll/management',
  announcements: '/announcements',
  integrations: '/integrations',
  notifications: '/notifications',
  candidates: '/candidates',
  jobOpenings: '/job-openings',

  // Settings (expandable submenu in sidebar)
  userManagement: '/user-management',
} as const;

export type RouteKey = keyof typeof Routes;

/**
 * Tolerant matcher for the post-login landing URL. The app has been observed
 * serving both `/admin/dashboard` and `/dashboard` depending on tenant config;
 * tests that gate on "user is authenticated" should use this pattern instead
 * of hard-coding either variant. `\b` keeps it strict enough to reject
 * `/dashboardx` etc.
 */
export const PostLoginUrl = /\/(admin\/)?dashboard\b/;

/**
 * Sidebar items split into direct navigators (have href) and expandable
 * parents (clicking opens a submenu instead of navigating).
 */
export const SidebarTopLevel = {
  direct: [
    { label: 'Dashboard', route: Routes.adminDashboard },
    { label: 'Payroll', route: Routes.payroll },
    { label: 'Celebration', route: Routes.adminCelebration },
    { label: 'Announcements', route: Routes.announcements },
    { label: 'Integrations', route: Routes.integrations },
    { label: 'Notifications', route: Routes.notifications },
  ],
  expandable: [
    'Interview',
    'Staff',
    'HRMS Geo',
    'Performance',
    'LMS',
    'Interaction',
    'Grievance',
    'Asset Management',
    'Settings',
  ],
} as const;

export const StaffSubmenu = [
  { label: 'Staff Overview', route: Routes.staffOverview },
  { label: 'Salary Overview', route: Routes.salaryOverview },
  { label: 'Salary Structure', route: Routes.salaryStructure },
  { label: 'Attendance', route: Routes.attendance },
  { label: 'Device Monitoring', route: Routes.deviceMonitoring },
  { label: 'Leaves Pending Approval', route: Routes.leavesPendingApproval },
  { label: 'Permission Approvals', route: Routes.permissionApprovals },
  { label: 'Punch Approvals', route: Routes.punchApprovals },
  { label: 'Fine Approvals', route: Routes.fineApprovals },
  { label: 'Loans', route: Routes.loans },
  { label: 'Expense Claims', route: Routes.expenseClaims },
  { label: 'Payslip Requests', route: Routes.payslipRequests },
  { label: 'Exit Formalities', route: Routes.exitFormalities },
] as const;
