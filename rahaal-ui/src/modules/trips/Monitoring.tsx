import { useState } from 'react';
import { useData } from '../../data/store';
import { Trip } from '../../data/types';
import { capacitySummary, dateWarnings, tripCustomers, completeness, today } from '../../lib/compute';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
export function Monitoring({ trip, go }: { trip: Trip; go: (p: string) => void }) {
  const { data } = useData(); const c = capacitySummary(data, trip); const warns = dateWarnings(data, trip); const [open, setOpen] = useState(false);
  const people = tripCustomers(data, trip); const incomplete = people.map((x) => ({ ...x, cp: completeness(x.c) })).filter((x) => x.cp.pct < 100);
  const daysLeft = trip.startDate ? Math.ceil((new Date(trip.startDate).getTime() - new Date(today()).getTime()) / 864e5) : null;
  const k = (l: string, v: number | string, sub?: string) => <div className="stat" key={l}><b>{v}</b><span>{l}</span>{sub && <small style={{ color: 'var(--muted)' }}>{sub}</small>}</div>;
  return (<div>
    {daysLeft !== null && daysLeft >= 0 && daysLeft <= trip.warnDays && <Alert kind="warning">تبقّى {daysLeft} يوم على بداية الرحلة.</Alert>}
    {warns.length > 0 ? <Alert kind="warning" title={`${warns.length} تحذير في تواريخ الرحلة`}><ul style={{ margin: 0, paddingInlineStart: 18 }}>{warns.map((w) => <li key={w.id}><b>{w.area}:</b> {w.text}</li>)}</ul></Alert> : <Alert kind="success">لا توجد تعارضات في التواريخ.</Alert>}
    <div className="stats">{k('المسجلون', c.registered)}{k('مقاعد الطيران', c.seats, `مستخدم ${c.seatsUsed} · متبقي ${c.seatsLeft}`)}{k('سعة مكة', c.makkah.total, `متبقي ${c.makkah.left}`)}{k('سعة المدينة', c.madinah.total, `متبقي ${c.madinah.left}`)}</div>
    {(c.extFlight > 0 || c.extHotel > 0) && <p style={{ color: 'var(--muted)' }}>خارجي (للعرض): طيران {c.extFlight} · فندق {c.extHotel}</p>}
    {c.seatsLeft < 0 && <Alert kind="error">عدد المسجلين تجاوز مقاعد الطيران.</Alert>}
    <div className="card"><div className="page-head" style={{ marginBottom: 0 }}><div className="grow"><h3 style={{ margin: 0 }}>نواقص المستندات</h3><small>{incomplete.length} من {people.length} غير مكتمل</small></div><Button variant="soft" disabled={!incomplete.length} onClick={() => setOpen(true)}>عرض التفاصيل</Button><Button variant="ghost" onClick={() => go(`/trips/${trip.id}/travelers`)}>المسافرون</Button></div></div>
    {open && <Modal title="نواقص المستندات" hideConfirm onClose={() => setOpen(false)} wide><div className="table-wrap"><table><thead><tr><th>الاسم</th><th>الاكتمال</th><th>الناقص</th></tr></thead><tbody>{incomplete.map((x) => <tr key={x.e.id}><td>{x.c.nameAr}</td><td><Badge tone="amber">{`${x.cp.pct}%`}</Badge></td><td>{x.cp.missing.join('، ')}</td></tr>)}</tbody></table></div></Modal>}
  </div>);
}
