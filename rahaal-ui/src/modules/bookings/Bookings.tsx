import { useState } from 'react';
import { useData } from '../../data/store';
import { Enrollment } from '../../data/types';
import { money } from '../../lib/format';
import { DataTable, Column } from '../../components/ui/DataTable';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { TextInput } from '../../components/ui/Field';
import { Alert } from '../../components/ui/Alert';
import { useToast } from '../../components/ui/Toast';
/** Invented module (assumptions A-BK-1..5): payments per enrollment. Status derived: unpaid / partial / paid. Single currency EGP. */
const payState = (e: Enrollment) => (e.paid <= 0 ? 'غير مدفوع' : e.paid >= e.price ? 'مدفوع بالكامل' : 'مدفوع جزئياً');
const TONE: Record<string, string> = { 'غير مدفوع': 'red', 'مدفوع جزئياً': 'amber', 'مدفوع بالكامل': 'green' };
export function Bookings() {
  const { data, update } = useData(); const toast = useToast(); const [st, setSt] = useState(''); const [trip, setTrip] = useState(''); const [pay, setPay] = useState<Enrollment | null>(null); const [amt, setAmt] = useState(''); const [err, setErr] = useState('');
  const cust = (e: Enrollment) => data.customers.find((c) => c.id === e.customerId); const place = (e: Enrollment) => e.container.type === 'trip' ? data.trips.find((t) => t.id === e.container.id)?.name ?? '' : 'مجموعة: ' + (data.groups.find((g) => g.id === e.container.id)?.name ?? '');
  const rows = data.enrollments.filter((e) => (!st || payState(e) === st) && (!trip || e.container.id === trip));
  const total = rows.reduce((a, e) => a + e.price, 0), paid = rows.reduce((a, e) => a + e.paid, 0);
  const cols: Column<Enrollment>[] = [
    { key: 'n', header: 'العميل', sortable: true, render: (e) => <b>{cust(e)?.nameAr}</b>, sortValue: (e) => cust(e)?.nameAr ?? '', csv: (e) => cust(e)?.nameAr ?? '' },
    { key: 't', header: 'الرحلة / المجموعة', render: place, csv: place },
    { key: 'p', header: 'السعر', sortable: true, render: (e) => money(e.price), sortValue: (e) => e.price, csv: (e) => String(e.price) },
    { key: 'd', header: 'المدفوع', render: (e) => money(e.paid), csv: (e) => String(e.paid) },
    { key: 'r', header: 'المتبقي', sortable: true, render: (e) => money(Math.max(0, e.price - e.paid)), sortValue: (e) => e.price - e.paid, csv: (e) => String(Math.max(0, e.price - e.paid)) },
    { key: 's', header: 'الحالة', render: (e) => <Badge tone={TONE[payState(e)]}>{payState(e)}</Badge>, csv: payState },
    { key: 'a', header: '', render: (e) => <Button size="sm" variant="soft" disabled={e.paid >= e.price} onClick={() => { setPay(e); setAmt(''); setErr(''); }}>تسجيل دفعة</Button> },
  ];
  const save = () => { if (!pay) return; const n = Number(amt); if (!(n > 0)) return setErr('أدخل مبلغاً أكبر من صفر'); if (pay.paid + n > pay.price) return setErr(`المبلغ أكبر من المتبقي (${money(pay.price - pay.paid)})`);
    update((d) => ({ ...d, enrollments: d.enrollments.map((x) => x.id === pay.id ? { ...x, paid: x.paid + n } : x) })); toast('تم تسجيل الدفعة'); setPay(null); };
  return (<div><div className="page-head"><div className="grow"><h1>الحجوزات والمدفوعات</h1><p>حالة الدفع لكل مسافر عبر كل الرحلات.</p></div></div>
    <div className="stats"><div className="stat"><b>{money(total)}</b><span>إجمالي المستحق</span></div><div className="stat"><b>{money(paid)}</b><span>المحصّل</span></div><div className="stat"><b>{money(total - paid)}</b><span>المتبقي</span></div></div>
    <div className="toolbar"><div className="selectwrap"><Select id="bs" label="" value={st} onChange={setSt} allowClear placeholder="حالة الدفع: الكل" options={Object.keys(TONE).map((x) => ({ value: x, label: x }))} /></div><div className="selectwrap"><Select id="bt" label="" value={trip} onChange={setTrip} allowClear searchable placeholder="الرحلة: الكل" options={[...data.trips.map((t) => ({ value: t.id, label: t.name })), ...data.groups.map((g) => ({ value: g.id, label: 'مجموعة: ' + g.name }))]} /></div></div>
    <DataTable rows={rows} columns={cols} rowKey={(e) => e.id} exportName="bookings" emptyTitle="لا توجد حجوزات" />
    {pay && <Modal title={`دفعة: ${cust(pay)?.nameAr}`} confirmLabel="حفظ الدفعة" onConfirm={save} onClose={() => setPay(null)}><Alert kind="info">المتبقي {money(pay.price - pay.paid)}</Alert><TextInput id="am" label="المبلغ (EGP)" type="number" min={0} value={amt} onChange={(v) => { setAmt(v); setErr(''); }} error={err} /></Modal>}</div>);
}
