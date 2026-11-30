import { useState } from 'react';
import { useData, uid } from '../../data/store';
import { FlightGroup, FlightLeg } from '../../data/types';
import { groupBooked, groupEnd, groupPhase, groupSeats, groupStart, linkedTrips, weekday } from '../../lib/compute';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Modal } from '../../components/ui/Modal';
import { DatePicker } from '../../components/ui/DatePicker';
import { TextInput, TextArea } from '../../components/ui/Field';
import { Icon } from '../../components/ui/Icon';
import { useToast } from '../../components/ui/Toast';
const blank = (): FlightLeg => ({ id: uid('l'), outDate: '', outTime: '', outFrom: '', outTo: '', outAirline: '', backDate: '', backTime: '', backFrom: '', backTo: '', backAirline: '', source: '', seats: 0, notes: '' });
export function FlightGroupPage({ g, go }: { g: FlightGroup; go: (p: string) => void }) {
  const { data, update } = useData(); const toast = useToast(); const [form, setForm] = useState<FlightLeg | null>(null); const [isNew, setIsNew] = useState(true); const [err, setErr] = useState<Record<string, string>>({}); const [del, setDel] = useState<string>('');
  const trips = linkedTrips(data, 'flightIds', g.id); const booked = groupBooked(data, g); const tot = groupSeats(g);
  const set = (fn: (x: FlightGroup) => FlightGroup) => update((d) => ({ ...d, flights: d.flights.map((x) => x.id === g.id ? fn(x) : x) }));
  const f = (k: keyof FlightLeg) => (v: string) => setForm((x) => x && { ...x, [k]: k === 'seats' ? Number(v) : v });
  const save = () => { if (!form) return; const e: Record<string, string> = {};
    if (!form.outDate) e.outDate = 'تاريخ الإقلاع مطلوب'; if (!form.backDate) e.backDate = 'تاريخ الهبوط مطلوب'; if (form.outDate && form.backDate && form.backDate < form.outDate) e.backDate = 'الإياب قبل الذهاب';
    if (!form.outFrom.trim()) e.outFrom = 'مطلوب'; if (!form.outTo.trim()) e.outTo = 'مطلوب'; if (!(form.seats > 0)) e.seats = 'السعة أكبر من صفر';
    if (!isNew && form.seats < groupBooked(data, g) && g.legs.length === 1) e.seats = `لا يمكن أن تقل السعة عن المحجوز (${groupBooked(data, g)})`;
    setErr(e); if (Object.keys(e).length) return; set((x) => ({ ...x, legs: isNew ? [...x.legs, form] : x.legs.map((l) => l.id === form.id ? form : l) })); setForm(null); toast(isNew ? 'تمت إضافة الرحلة' : 'تم حفظ التعديل'); };
  const leg = (l: FlightLeg, i: number) => (<div key={l.id} className="card"><div className="page-head" style={{ marginBottom: 6 }}><div className="grow"><h3 style={{ margin: 0 }}>الرحلة {i + 1}</h3></div><Button size="sm" variant="ghost" onClick={() => { setIsNew(false); setErr({}); setForm({ ...l }); }}><Icon name="edit" /> تعديل</Button><Button size="sm" variant="ghost" onClick={() => setDel(l.id)}><Icon name="trash" /> حذف</Button></div>
    <div className="row2"><div><h4>الذهاب</h4><div className="kv"><span>تاريخ الإقلاع</span><b>{l.outDate} <small>{weekday(l.outDate)}</small></b><span>الساعة</span><b className="ltr">{l.outTime || '—'}</b><span>مطار الإقلاع</span><b>{l.outFrom}</b><span>مطار الهبوط</span><b>{l.outTo}</b><span>الخطوط الجوية</span><b>{l.outAirline || '—'}</b></div></div>
      <div><h4>الإياب</h4><div className="kv"><span>تاريخ الهبوط</span><b>{l.backDate} <small>{weekday(l.backDate)}</small></b><span>الساعة</span><b className="ltr">{l.backTime || '—'}</b><span>مطار الإقلاع</span><b>{l.backFrom}</b><span>مطار الهبوط</span><b>{l.backTo}</b><span>الخطوط الجوية</span><b>{l.backAirline || '—'}</b></div></div></div>
    <div className="kv"><span>مصدر الحجز</span><b>{l.source || '—'}</b><span>السعة</span><b>{l.seats}</b><span>الملاحظات</span><b>{l.notes || '—'}</b></div></div>);
  return (<div>
    <div className="page-head"><Button variant="ghost" onClick={() => go('/flights')}>‹ كل المجموعات</Button><div className="grow"><h1>{g.name} <Badge>{groupPhase(g)}</Badge></h1><p className="ltr">{g.code}</p></div><Button onClick={() => { setIsNew(true); setErr({}); setForm(blank()); }}><Icon name="plus" /> إضافة رحلة</Button></div>
    <div className="stats"><div className="stat"><b>{g.legs.length}</b><span>عدد الرحلات</span></div><div className="stat"><b>{tot}</b><span>السعة الإجمالية</span></div><div className="stat"><b>{booked}</b><span>إجمالي السعة المحجوزة</span></div><div className="stat"><b>{tot - booked}</b><span>إجمالي السعة المتبقية</span></div><div className="stat"><b>{groupStart(g) || '—'}</b><span>بداية المجموعة</span></div><div className="stat"><b>{groupEnd(g) || '—'}</b><span>نهاية المجموعة</span></div></div>
    {g.legs.length === 0 ? <div className="empty card"><b>لا توجد رحلات في المجموعة</b>أضف رحلة واحدة على الأقل (ذهاب وإياب).</div> : <div className="stack">{g.legs.map(leg)}</div>}
    <div className="card" style={{ marginTop: 14 }}><h3>الرحلات المرتبطة</h3>{trips.length === 0 ? <p style={{ color: 'var(--muted)' }}>لا توجد رحلات مرتبطة بهذه المجموعة.</p> : <div className="cards">{trips.map((t) => <div key={t.id} className="card"><b>{t.name}</b> <span className="ltr">{t.code}</span><div><Button size="sm" variant="soft" onClick={() => go('/trips/' + t.id + '/settings')}>الذهاب إلى الرحلة</Button></div></div>)}</div>}</div>
    {form && <Modal title={isNew ? 'إضافة رحلة' : 'تعديل الرحلة'} confirmLabel="حفظ" onConfirm={save} onClose={() => setForm(null)} wide>
      {Object.keys(err).length > 0 && <Alert kind="error">راجع الحقول المظللة.</Alert>}
      <div className="row2"><div><h4>الذهاب</h4><div className="form-grid"><DatePicker id="od" label="تاريخ الإقلاع" required value={form.outDate} onChange={f('outDate')} error={err.outDate} /><TextInput id="ot" label="الساعة" type="time" ltr value={form.outTime} onChange={f('outTime')} /><TextInput id="of" label="مطار الإقلاع" required value={form.outFrom} onChange={f('outFrom')} error={err.outFrom} /><TextInput id="oto" label="مطار الهبوط" required value={form.outTo} onChange={f('outTo')} error={err.outTo} /><TextInput id="oa" label="اسم الخطوط الجوية" value={form.outAirline} onChange={f('outAirline')} className="full" /></div><small>اليوم: {weekday(form.outDate) || '—'}</small></div>
        <div><h4>الإياب</h4><div className="form-grid"><DatePicker id="bd" label="تاريخ الهبوط" required value={form.backDate} onChange={f('backDate')} error={err.backDate} /><TextInput id="bt" label="الساعة" type="time" ltr value={form.backTime} onChange={f('backTime')} /><TextInput id="bf" label="مطار الإقلاع" value={form.backFrom} onChange={f('backFrom')} /><TextInput id="bto" label="مطار الهبوط" value={form.backTo} onChange={f('backTo')} /><TextInput id="ba" label="اسم الخطوط الجوية" value={form.backAirline} onChange={f('backAirline')} className="full" /></div><small>اليوم: {weekday(form.backDate) || '—'}</small></div></div>
      <h4>بيانات مشتركة بين الذهاب والإياب</h4><div className="form-grid"><TextInput id="so" label="مصدر الحجز" value={form.source} onChange={f('source')} /><TextInput id="se" label="السعة (عدد المقاعد)" required type="number" min={0} value={form.seats} onChange={f('seats')} error={err.seats} /><TextArea id="no" label="الملاحظات" value={form.notes} onChange={f('notes')} className="full" /></div></Modal>}
    {del && <Modal title="حذف الرحلة" danger confirmLabel="حذف" onConfirm={() => { set((x) => ({ ...x, legs: x.legs.filter((l) => l.id !== del) })); setDel(''); toast('تم حذف الرحلة'); }} onClose={() => setDel('')}>{g.legs.length === 1 && booked > 0 ? <Alert kind="warning">هذه آخر رحلة في المجموعة وفيها {booked} محجوز. لن يبقى للمجموعة سعة.</Alert> : <p>حذف هذه الرحلة من المجموعة؟</p>}</Modal>}
  </div>);
}
