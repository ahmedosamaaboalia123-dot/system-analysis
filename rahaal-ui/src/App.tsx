import { useHashRoute } from './lib/router';
import { useData } from './data/store';
import { AppShell, Crumb } from './shell/AppShell';
import { TripsHome } from './modules/trips/TripsHome';
import { TripDetails } from './modules/trips/TripDetails';
import { Customers } from './modules/customers/Customers';
import { Bookings } from './modules/bookings/Bookings';
import { DesignSystem } from './design-system/DesignSystem';
import { SECTIONS } from './modules/trips/Settings';
export default function App() {
  const [route, go] = useHashRoute(); const { data, reset } = useData();
  const [path, qs] = route.split('?'); const params = new URLSearchParams(qs ?? ''); const seg = path.split('/').filter(Boolean);
  const crumbs: Crumb[] = [{ label: 'الرئيسية', path: '/trips' }]; let body;
  if (seg[0] === 'trips' && seg[1]) { const t = data.trips.find((x) => x.id === seg[1]); crumbs.push({ label: 'الرحلات', path: '/trips' }, { label: t?.name ?? 'غير موجودة', path: `/trips/${seg[1]}/settings` }); const sec = seg[3]; if (sec) crumbs.push({ label: SECTIONS.find((s) => s.id === sec)?.label ?? sec });
    body = <TripDetails id={seg[1]} tab={seg[2] ?? 'settings'} section={seg[3] ?? ''} go={go} />; }
  else if (seg[0] === 'customers') { crumbs.push({ label: 'العملاء والمعتمرون' }); body = <Customers />; }
  else if (seg[0] === 'bookings') { crumbs.push({ label: 'الحجوزات والمدفوعات' }); body = <Bookings />; }
  else if (seg[0] === 'design-system') { crumbs.push({ label: 'نظام التصميم' }); body = <DesignSystem />; }
  else { crumbs.push({ label: 'الرحلات' }); body = <TripsHome key={route} go={go} query={params.get('q') ?? ''} openNew={(params.get('new') as '1' | 'trial') ?? ''} />; }
  return <AppShell route={'/' + (seg[0] ?? 'trips')} fullRoute={route} go={go} crumbs={crumbs} onReset={() => { reset(); go('/trips'); }}>{body}</AppShell>;
}
