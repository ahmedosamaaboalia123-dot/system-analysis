import { PageProps } from '../../App';
import type { AppData } from '../../data/types';
import { TripsHome } from './TripsHome';
import { TripDetails } from './TripDetails';
import { SECTIONS } from './Settings';
export const crumbs = (seg: string[], data: AppData) => {
  const c = [{ label: 'الرحلات', path: '/trips' }];
  if (seg[1]) { const t = data.trips.find((x) => x.id === seg[1]); c.push({ label: t?.name ?? 'غير موجودة', path: `/trips/${seg[1]}/settings` }); if (seg[3]) c.push({ label: SECTIONS.find((s) => s.id === seg[3])?.label ?? seg[3], path: '' }); }
  return c;
};
export default function Trips({ seg, params, go }: PageProps) {
  if (seg[1]) return <TripDetails id={seg[1]} tab={seg[2] ?? 'settings'} section={seg[3] ?? ''} go={go} />;
  return <TripsHome go={go} query={params.get('q') ?? ''} openNew={(params.get('new') as '1' | 'trial') ?? ''} view={(['trial', 'dashboard'].includes(params.get('view') ?? '') ? params.get('view') : 'all') as 'all' | 'trial' | 'dashboard'} />;
}
