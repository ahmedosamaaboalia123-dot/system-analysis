import type { IconName } from '../icons/Icon';
/**
 * Sidebar registry: the 15 modules of the Rahaal system, in the order of the requirements document.
 * One source for every module, its icon and its sub-pages. `built` says whether the module has its own screens;
 * a module without a spec yet shows a clearly marked placeholder page (no invented features).
 * Sub-page labels come from the user's module specs; edit here only.
 */
export interface SubModule { path: string; label: string }
export interface ModuleItem { id: string; path: string; label: string; en: string; icon: IconName; built: boolean; children: SubModule[] }
export const MODULES: ModuleItem[] = [
  { id: 'trips', path: '/trips', label: 'الرحلات', en: 'Trips', icon: 'trips', built: true, children: [{ path: '/trips', label: 'كل الرحلات' }] },
  { id: 'flights', path: '/flights', label: 'الطيران', en: 'Flights', icon: 'plane', built: true, children: [{ path: '/flights', label: 'مجموعات الطيران' }] },
  { id: 'hotels', path: '/hotels', label: 'الفنادق', en: 'Hotels', icon: 'hotel', built: true, children: [{ path: '/hotels', label: 'اتفاقيات الفنادق' }] },
  { id: 'customers', path: '/customers', label: 'العملاء', en: 'Customers', icon: 'customers', built: true, children: [{ path: '/customers', label: 'كل العملاء' }] },
  { id: 'supervisors', path: '/supervisors', label: 'المشرفون', en: 'Supervisors', icon: 'shield', built: true, children: [{ path: '/supervisors', label: 'المشرفون' }, { path: '/supervisors?tab=stats', label: 'الإحصائيات' }] },
  { id: 'documents', path: '/documents', label: 'المستندات', en: 'Documents', icon: 'doc', built: true, children: [{ path: '/documents', label: 'أرشيف المستندات' }] },
  { id: 'employees', path: '/employees', label: 'الموظفون', en: 'Employees', icon: 'users', built: true, children: [{ path: '/employees', label: 'الموظفون' }, { path: '/employees?tab=absence', label: 'سجل الغياب اليومي' }] },
  { id: 'accounting', path: '/accounting', label: 'الحسابات', en: 'Accounting', icon: 'wallet', built: false, children: [] },
  { id: 'tasks', path: '/tasks', label: 'المهام', en: 'Tasks', icon: 'clipboard', built: true, children: [{ path: '/tasks', label: 'إدارة المهام' }, { path: '/tasks?tab=mine', label: 'مهامي' }, { path: '/tasks?tab=review', label: 'مراجعة واعتماد' }, { path: '/tasks?tab=alerts', label: 'التنبيهات والمخالفات' }] },
  { id: 'assistant', path: '/assistant', label: 'ساعدني', en: 'AI Assistant', icon: 'sparkle', built: false, children: [] },
  { id: 'reports', path: '/reports', label: 'التقارير', en: 'Reports', icon: 'chart', built: false, children: [] },
  { id: 'external-portal', path: '/external-portal', label: 'بوابة الخدمات الخارجية', en: 'External Services Portal', icon: 'globe', built: false, children: [] },
  { id: 'customer-portal', path: '/customer-portal', label: 'بوابة العملاء', en: 'Customer Portal', icon: 'door', built: false, children: [] },
  { id: 'supervisor-portal', path: '/supervisor-portal', label: 'بوابة المشرفين', en: 'Supervisor Portal', icon: 'door', built: false, children: [] },
  { id: 'settings', path: '/settings', label: 'الإعدادات', en: 'Settings', icon: 'settings', built: false, children: [] },
];
/** Not a business module: reachable from the account menu and #/design-system, never listed in the sidebar. */
export const DESIGN_SYSTEM_PATH = '/design-system';
