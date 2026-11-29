import type { IconName } from '../icons/Icon';
/**
 * Sidebar registry. One source for every module, its icon and its sub-modules.
 * The backend dev only needs this file + src/modules/<name>. The sidebar is the same in all modules.
 * Sub-module labels are placeholders agreed from the spec; edit here only.
 */
export interface SubModule { path: string; label: string }
export interface ModuleItem { id: string; path: string; label: string; icon: IconName; ready: boolean; reason?: string; children: SubModule[] }
export const MODULES: ModuleItem[] = [
  { id: 'trips', path: '/trips', label: 'الرحلات', icon: 'trips', ready: true, children: [
    { path: '/trips', label: 'كل الرحلات' }, { path: '/trips?new=1', label: 'رحلة جديدة' }, { path: '/trips?new=trial', label: 'رحلة تجريبية' }] },
  { id: 'flights', path: '/flights', label: 'الطيران', icon: 'plane', ready: false, reason: 'موديول الطيران غير متاح بعد', children: [{ path: '/flights', label: 'كتل الطيران' }] },
  { id: 'hotels', path: '/hotels', label: 'الفنادق', icon: 'hotel', ready: false, reason: 'موديول الفنادق غير متاح بعد', children: [{ path: '/hotels', label: 'اتفاقيات الفنادق' }] },
  { id: 'customers', path: '/customers', label: 'العملاء والمعتمرون', icon: 'customers', ready: true, children: [{ path: '/customers', label: 'قائمة العملاء' }] },
  { id: 'bookings', path: '/bookings', label: 'الحجوزات والمدفوعات', icon: 'receipt', ready: true, children: [{ path: '/bookings', label: 'الحجوزات والمدفوعات' }] },
  { id: 'supervisors', path: '/supervisors', label: 'المشرفون', icon: 'shield', ready: false, reason: 'موديول المشرفين غير متاح بعد', children: [{ path: '/supervisors', label: 'قائمة المشرفين' }] },
  { id: 'tasks', path: '/tasks', label: 'المهام', icon: 'clipboard', ready: false, reason: 'موديول المهام غير متاح بعد', children: [{ path: '/tasks', label: 'كل المهام' }] },
  { id: 'design-system', path: '/design-system', label: 'نظام التصميم', icon: 'palette', ready: true, children: [{ path: '/design-system', label: 'الأيقونات والمكونات' }] },
];
