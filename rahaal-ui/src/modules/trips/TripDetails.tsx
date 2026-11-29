import { useData } from '../../data/store';
import { displayStatus } from '../../lib/compute';
import { Badge } from '../../components/ui/Badge';
import { Tabs } from '../../components/ui/Tabs';
import { SettingsHub, SettingsPage } from './Settings';
import { Monitoring } from './Monitoring';
import { Travelers } from './Travelers';
export function TripDetails({ id, tab, section, go }: { id: string; tab: string; section: string; go: (p: string) => void }) {
  const { data } = useData(); const trip = data.trips.find((t) => t.id === id);
  if (!trip) return <div className="empty card"><b>الرحلة غير موجودة</b><button className="btn" onClick={() => go('/trips')}>العودة للرحلات</button></div>;
  const base = `/trips/${id}`;
  return (<div><div className="page-head"><div className="grow"><h1>{trip.name} <Badge>{displayStatus(trip)}</Badge></h1><p className="ltr">{trip.code}</p></div></div>
    <Tabs value={tab as 'settings'} onChange={(t) => go(`${base}/${t}`)} tabs={[{ id: 'settings', label: 'الإعدادات' }, { id: 'monitoring', label: 'المتابعة' }, { id: 'travelers', label: 'المسافرون' }]} />
    {tab === 'monitoring' ? <Monitoring trip={trip} go={go} /> : tab === 'travelers' ? <Travelers trip={trip} /> : section ? <SettingsPage trip={trip} section={section} back={() => go(`${base}/settings`)} /> : <SettingsHub trip={trip} go={(s) => go(`${base}/settings/${s}`)} />}</div>);
}
