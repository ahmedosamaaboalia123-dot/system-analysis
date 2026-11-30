import { PageProps } from '../../App';
import { useData } from '../../data/store';
import type { AppData } from '../../data/types';
import { FlightsHome } from './FlightsHome';
import { FlightGroupPage } from './FlightGroupPage';
export const crumbs = (seg: string[], data: AppData) => seg[1] ? [{ label: 'الطيران', path: '/flights' }, { label: data.flights.find((g) => g.id === seg[1])?.name ?? 'غير موجودة' }] : [{ label: 'الطيران' }];
export default function Flights({ seg, go }: PageProps) {
  const { data } = useData(); const g = seg[1] ? data.flights.find((x) => x.id === seg[1]) : null;
  if (seg[1]) return g ? <FlightGroupPage g={g} go={go} /> : <div className="empty card"><b>المجموعة غير موجودة</b></div>;
  return <FlightsHome go={go} />;
}
