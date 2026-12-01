import { ReactNode, useState } from 'react';
import { useData, uid } from '../../data/store';
import { Trip, Transport, ManualEvent, PurchaseItem } from '../../data/types';
import { prepChecks, tripFlights, tripHotels, agreementCapacity, flightSeats, groupSeats, purchasesTotal, itemTotal, hasPrices } from '../../lib/compute';
import { toHijri, nightsBetween } from '../../lib/dates';
import { money } from '../../lib/format';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { Icon, IconName } from '../../components/ui/Icon';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { DatePicker } from '../../components/ui/DatePicker';
import { TextInput, TextArea } from '../../components/ui/Field';
import { useToast, useConfirm } from '../../components/ui/Toast';

export const SECTIONS: { id: string; label: string; icon: IconName; hint: string }[] = [
  { id: 'flights', label: 'الطيران', icon: 'plane', hint: 'ربط كتل الطيران بالرحلة' },
  { id: 'hotels', label: 'الفنادق', icon: 'hotel', hint: 'ربط اتفاقيات الفنادق' },
  { id: 'supervisors', label: 'المشرفون', icon: 'users', hint: 'المشرفون المرافقون' },
  { id: 'transport', label: 'المواصلات', icon: 'trips', hint: 'مصر ومكة والمدينة' },
  { id: 'timeline', label: 'الجدول الزمني', icon: 'calendar', hint: 'أحداث يدوية وتلقائية' },
  { id: 'purchases', label: 'المشتريات', icon: 'doc', hint: 'بنود وتكاليف' },
  { id: 'pricing', label: 'التسعيرات', icon: 'check', hint: 'بالغ وطفل ورضيع' },
  { id: 'notes', label: 'ملاحظات وإضافات', icon: 'doc', hint: 'ملاحظات داخلية وأرقام خارجية' },
];

export function SettingsHub({ trip, go }: { trip: Trip; go: (s: string) => void }) {
  const { data, update } = useData(); const toast = useToast(); const confirm = useConfirm(); const checks = prepChecks(trip);
  const [edit, setEdit] = useState(false);
  const status = (id: string) => ({ flights: trip.flightIds.length, hotels: trip.hotelIds.length, supervisors: trip.supervisorIds.length, transport: trip.transports.length, timeline: trip.events.length, purchases: trip.purchases.length, pricing: hasPrices(trip) ? 1 : 0, notes: trip.notes.length } as Record<string, number>)[id];
  const ok = (id: string) => (id === 'pricing' ? hasPrices(trip) : status(id) > 0);
  return (<div>
    <div className="card" style={{ marginBottom: 14 }}><div className="page-head" style={{ marginBottom: 8 }}><div className="grow"><h3 style={{ margin: 0 }}>الإعدادات الأساسية</h3></div><Button variant="soft" size="sm" onClick={() => setEdit(true)}>تعديل</Button></div>
      <div className="kv"><span>الكود</span><b className="ltr">{trip.code}</b><span>النوع / المستوى</span><b>{trip.kind} · {trip.tier}</b>
        <span>البداية</span><b>{trip.startDate || '—'} {trip.startDate && <small className="hijri">{toHijri(trip.startDate)}</small>}</b><span>النهاية</span><b>{trip.endDate || '—'} {trip.endDate && <small className="hijri">{toHijri(trip.endDate)}</small>}</b>
        <span>عدد الليالي</span><b>{nightsBetween(trip.startDate, trip.endDate) || '—'}</b><span>تنبيه قبل الموعد</span><b>{trip.warnDays} يوم</b></div></div>
    {trip.flag === 'normal' && !checks.every((c) => c.ok) && <Alert kind="warning" title="الرحلة ما زالت غير مكتملة التجهيز">{checks.filter((c) => !c.ok).map((c) => c.label).join('، ')}</Alert>}
    <div className="hub">{SECTIONS.map((s) => (<button key={s.id} className="hub-card" onClick={() => go(s.id)}><Icon name={s.icon} /><b>{s.label}</b><small>{s.hint}</small><Badge tone={ok(s.id) ? 'green' : 'amber'}>{ok(s.id) ? 'تم الإعداد' : 'لم يُعدّ بعد'}</Badge></button>))}</div>
    {trip.flag !== 'cancelled' ? <div style={{ marginTop: 16 }}><Button variant="danger" onClick={() => confirm({ title: 'إلغاء الرحلة', text: 'سيتم إلغاء الرحلة. لا يتم حذف أي مسافر.', label: 'إلغاء الرحلة' }, () => { update((d) => ({ ...d, trips: d.trips.map((t) => t.id === trip.id ? { ...t, flag: 'cancelled' } : t) })); toast('تم إلغاء الرحلة'); })}>إلغاء الرحلة</Button></div> : null}
    {edit && <EditBasics trip={trip} onClose={() => setEdit(false)} />}
  </div>);
}
function useTrip(trip: Trip) { const { update } = useData(); return (fn: (t: Trip) => Trip) => update((d) => ({ ...d, trips: d.trips.map((t) => (t.id === trip.id ? fn(t) : t)) })); }
function EditBasics({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const set = useTrip(trip); const toast = useToast(); const [f, setF] = useState({ name: trip.name, description: trip.description, startDate: trip.startDate, endDate: trip.endDate, warnDays: trip.warnDays }); const [err, setErr] = useState('');
  const save = () => { if (!f.name.trim()) return setErr('الاسم مطلوب'); if (f.startDate && f.endDate && f.endDate < f.startDate) return setErr('النهاية قبل البداية'); set((t) => ({ ...t, ...f })); toast('تم حفظ الإعدادات'); onClose(); };
  return (<Modal title="تعديل الإعدادات الأساسية" confirmLabel="حفظ" onConfirm={save} onClose={onClose}><div className="form-grid">
    <TextInput id="e-n" label="اسم الرحلة" required value={f.name} onChange={(v) => { setF({ ...f, name: v }); setErr(''); }} error={err} className="full" /><TextArea id="e-d" label="الوصف" value={f.description} onChange={(v) => setF({ ...f, description: v })} className="full" />
    <DatePicker id="e-s" label="بداية الرحلة" value={f.startDate} onChange={(v) => setF({ ...f, startDate: v })} /><DatePicker id="e-e" label="نهاية الرحلة" value={f.endDate} min={f.startDate} onChange={(v) => setF({ ...f, endDate: v })} />
    <TextInput id="e-w" label="عدد أيام التنبيه" type="number" value={f.warnDays} onChange={(v) => setF({ ...f, warnDays: Number(v) || 0 })} min={0} /></div></Modal>);
}
const Back = ({ onBack, title, children }: { onBack: () => void; title: string; children?: ReactNode }) => (<div className="page-head"><Button variant="ghost" onClick={onBack}>‹ رجوع للإعدادات</Button><div className="grow"><h2 style={{ margin: 0 }}>{title}</h2></div>{children}</div>);

export function SettingsPage({ trip, section, back }: { trip: Trip; section: string; back: () => void }) {
  const s = SECTIONS.find((x) => x.id === section); const title = s?.label ?? 'إعداد';
  switch (section) {
    case 'flights': return <Linker trip={trip} back={back} title={title} kind="flights" />;
    case 'hotels': return <Linker trip={trip} back={back} title={title} kind="hotels" />;
    case 'supervisors': return <Linker trip={trip} back={back} title={title} kind="supervisors" />;
    case 'transport': return <TransportPage trip={trip} back={back} title={title} />;
    case 'timeline': return <TimelinePage trip={trip} back={back} title={title} />;
    case 'purchases': return <PurchasesPage trip={trip} back={back} title={title} />;
    case 'pricing': return <PricingPage trip={trip} back={back} title={title} />;
    default: return <NotesPage trip={trip} back={back} title={title} />;
  }
}
function Linker({ trip, back, title, kind }: { trip: Trip; back: () => void; title: string; kind: 'flights' | 'hotels' | 'supervisors' }) {
  const { data } = useData(); const set = useTrip(trip); const toast = useToast(); const [pick, setPick] = useState('');
  const key = kind === 'flights' ? 'flightIds' : kind === 'hotels' ? 'hotelIds' : 'supervisorIds'; const ids = trip[key] as string[];
  const all = kind === 'flights' ? data.flights.map((f) => ({ id: f.id, label: `${f.name} (${f.code})`, sub: `${f.legs.length} رحلة · ${groupSeats(f)} مقعد` })) : kind === 'hotels' ? data.hotels.map((h) => ({ id: h.id, label: `${h.name} (${h.city})`, sub: `${h.start} ← ${h.end}` })) : data.supervisors.map((x) => ({ id: x.id, label: x.name, sub: x.phoneEg || x.phoneSa }));
  const linked = all.filter((a) => ids.includes(a.id)); const avail = all.filter((a) => !ids.includes(a.id));
  const fl = tripFlights(data, trip), ho = tripHotels(data, trip);
  return (<div><Back onBack={back} title={title} />
    <p style={{ color: 'var(--muted)' }}>البيانات الأساسية تُدار في موديولها المستقل ويتم هنا الربط فقط.</p>
    <div className="toolbar"><div className="selectwrap" style={{ minWidth: 280 }}><Select id="lk" label="" value={pick} onChange={setPick} placeholder="اختر للربط" searchable options={avail.map((a) => ({ value: a.id, label: a.label, sub: a.sub }))} /></div>
      <Button disabled={!pick} onClick={() => { set((t) => ({ ...t, [key]: [...(t[key] as string[]), pick] })); setPick(''); toast('تم الربط'); }}>ربط</Button></div>
    {linked.length === 0 ? <div className="empty card"><b>لا يوجد شيء مربوط</b>اختر من القائمة وأضفه.</div> : <div className="cards">{linked.map((l) => (<div key={l.id} className="card"><b>{l.label}</b><div style={{ color: 'var(--muted)' }}>{l.sub}</div><Button variant="ghost" size="sm" onClick={() => { set((t) => ({ ...t, [key]: (t[key] as string[]).filter((x) => x !== l.id) })); toast('تم فك الربط'); }}>فك الربط</Button></div>))}</div>}
    {kind === 'flights' && <p>مقاعد الذهاب الإجمالية: <b>{flightSeats(fl)}</b> (لا تُجمع مقاعد العودة).</p>}
    {kind === 'hotels' && <p>السعة الإجمالية للفنادق: <b>{ho.reduce((a, h) => a + agreementCapacity(h), 0)}</b> فرد.</p>}
  </div>);
}
function TransportPage({ trip, back, title }: { trip: Trip; back: () => void; title: string }) {
  const set = useTrip(trip); const toast = useToast(); const confirm = useConfirm(); const [open, setOpen] = useState(false); const [f, setF] = useState<Transport>({ id: '', region: 'مصر', vehicle: '', from: '', to: '', date: '', time: '', details: '' }); const [err, setErr] = useState('');
  const save = () => { if (!f.vehicle.trim() || !f.from.trim() || !f.to.trim()) return setErr('المركبة ونقطتا الانطلاق والوصول مطلوبة'); set((t) => ({ ...t, transports: [...t.transports, { ...f, id: uid('tr') }] })); setOpen(false); setErr(''); toast('تمت إضافة المواصلات'); };
  return (<div><Back onBack={back} title={title}><Button onClick={() => setOpen(true)}><Icon name="plus" /> إضافة</Button></Back>
    <Alert kind="info">نقطة التجمع: <b>{trip.pickup || 'غير محددة'}</b></Alert><div className="toolbar"><TextInput id="pk" label="نقطة التجمع" value={trip.pickup} onChange={(v) => set((t) => ({ ...t, pickup: v }))} /></div>
    {trip.transports.length === 0 ? <div className="empty card"><b>لا توجد مواصلات</b>أضف أول رحلة مواصلات.</div> : <div className="cards">{trip.transports.map((x) => <div className="card" key={x.id}><Badge tone="blue">{x.region}</Badge> <b>{x.vehicle}</b><div>{x.from} ← {x.to}</div><small>{x.date} {x.time}</small><div><Button variant="ghost" size="sm" onClick={() => confirm({ title: 'حذف المواصلات', text: 'هل تريد حذف هذه المواصلات؟', label: 'حذف' }, () => { set((t) => ({ ...t, transports: t.transports.filter((y) => y.id !== x.id) })); toast('تم حذف المواصلات'); })}>حذف</Button></div></div>)}</div>}
    {open && <Modal title="إضافة مواصلات" onConfirm={save} confirmLabel="حفظ" onClose={() => setOpen(false)}><div className="form-grid"><Select id="rg" label="المنطقة" value={f.region} onChange={(v) => setF({ ...f, region: v as Transport['region'] })} options={['مصر', 'مكة', 'المدينة'].map((x) => ({ value: x, label: x }))} />
      <TextInput id="vh" label="المركبة" required value={f.vehicle} onChange={(v) => setF({ ...f, vehicle: v })} error={err} /><TextInput id="fr" label="من" required value={f.from} onChange={(v) => setF({ ...f, from: v })} /><TextInput id="to" label="إلى" required value={f.to} onChange={(v) => setF({ ...f, to: v })} />
      <DatePicker id="dt" label="التاريخ" value={f.date} onChange={(v) => setF({ ...f, date: v })} /><TextInput id="tm" label="الوقت" type="time" ltr value={f.time} onChange={(v) => setF({ ...f, time: v })} /></div></Modal>}</div>);
}
function TimelinePage({ trip, back, title }: { trip: Trip; back: () => void; title: string }) {
  const { data } = useData(); const set = useTrip(trip); const toast = useToast(); const confirm = useConfirm(); const [open, setOpen] = useState(false); const [f, setF] = useState<ManualEvent>({ id: '', title: '', description: '', startDate: '', endDate: '', time: '' }); const [err, setErr] = useState('');
  const auto = [...(trip.startDate ? [{ d: trip.startDate, t: 'بداية الرحلة', a: true }] : []), ...tripFlights(data, trip).flatMap((g) => g.legs.flatMap((x) => [{ d: x.outDate, t: `ذهاب: ${g.name}`, a: true }, { d: x.backDate, t: `عودة: ${g.name}`, a: true }])), ...tripHotels(data, trip).flatMap((h) => [{ d: h.start, t: `دخول ${h.name}`, a: true }, { d: h.end, t: `خروج ${h.name}`, a: true }]), ...(trip.endDate ? [{ d: trip.endDate, t: 'نهاية الرحلة', a: true }] : []), ...trip.events.map((e) => ({ d: e.startDate, t: e.title, a: false, id: e.id }))].sort((a, b) => a.d.localeCompare(b.d));
  const save = () => { if (!f.title.trim() || !f.startDate) return setErr('العنوان وتاريخ البداية مطلوبان'); set((t) => ({ ...t, events: [...t.events, { ...f, id: uid('ev') }] })); setOpen(false); setErr(''); toast('تمت إضافة الحدث'); };
  return (<div><Back onBack={back} title={title}><Button onClick={() => setOpen(true)}><Icon name="plus" /> حدث يدوي</Button></Back>
    {auto.length === 0 ? <div className="empty card"><b>لا توجد أحداث</b>اربط طيراناً أو فندقاً أو أضف حدثاً يدوياً.</div> : <ol className="timeline">{auto.map((e, i) => <li key={i}><b>{e.t}</b> <small className="ltr">{e.d}</small> <small className="hijri">{toHijri(e.d)}</small> <Badge tone={e.a ? '' : 'blue'}>{e.a ? 'تلقائي' : 'يدوي'}</Badge>{!e.a && <Button variant="ghost" size="sm" onClick={() => confirm({ title: 'حذف الحدث', text: 'هل تريد حذف هذا الحدث؟', label: 'حذف' }, () => { set((t) => ({ ...t, events: t.events.filter((x) => x.id !== (e as { id?: string }).id) })); toast('تم حذف الحدث'); })}>حذف</Button>}</li>)}</ol>}
    {open && <Modal title="حدث يدوي" confirmLabel="حفظ" onConfirm={save} onClose={() => setOpen(false)}><div className="form-grid"><TextInput id="ev-t" label="العنوان" required value={f.title} onChange={(v) => setF({ ...f, title: v })} error={err} className="full" /><DatePicker id="ev-s" label="التاريخ" required value={f.startDate} onChange={(v) => setF({ ...f, startDate: v })} /><TextInput id="ev-m" label="الوقت" type="time" ltr value={f.time} onChange={(v) => setF({ ...f, time: v })} /><TextArea id="ev-d" label="الوصف" value={f.description} onChange={(v) => setF({ ...f, description: v })} className="full" /></div></Modal>}</div>);
}
function PurchasesPage({ trip, back, title }: { trip: Trip; back: () => void; title: string }) {
  const set = useTrip(trip); const toast = useToast(); const confirm = useConfirm(); const [open, setOpen] = useState(false); const [f, setF] = useState<PurchaseItem>({ id: '', name: '', description: '', price: 0, qty: 1 }); const [err, setErr] = useState('');
  const save = () => { if (!f.name.trim()) return setErr('اسم البند مطلوب'); if (f.price < 0 || f.qty < 1) return setErr('السعر والكمية غير صالحين'); set((t) => ({ ...t, purchases: [...t.purchases, { ...f, id: uid('pu') }] })); setOpen(false); setErr(''); toast('تمت إضافة البند'); };
  return (<div><Back onBack={back} title={title}><Button onClick={() => setOpen(true)}><Icon name="plus" /> بند</Button></Back>
    {trip.purchases.length === 0 ? <div className="empty card"><b>لا توجد مشتريات</b></div> : <div className="table-wrap"><table><thead><tr><th>البند</th><th>السعر</th><th>الكمية</th><th>الإجمالي</th><th /></tr></thead><tbody>{trip.purchases.map((p) => <tr key={p.id}><td>{p.name}</td><td>{money(p.price)}</td><td>{p.qty}</td><td>{money(itemTotal(p))}</td><td><Button variant="ghost" size="sm" onClick={() => confirm({ title: 'حذف البند', text: 'هل تريد حذف هذا البند من المشتريات؟', label: 'حذف' }, () => { set((t) => ({ ...t, purchases: t.purchases.filter((x) => x.id !== p.id) })); toast('تم حذف البند'); })}>حذف</Button></td></tr>)}</tbody></table></div>}
    <p>إجمالي المشتريات: <b>{money(purchasesTotal(trip))}</b></p>
    {open && <Modal title="بند مشتريات" confirmLabel="حفظ" onConfirm={save} onClose={() => setOpen(false)}><div className="form-grid"><TextInput id="pn" label="الاسم" required value={f.name} onChange={(v) => setF({ ...f, name: v })} error={err} className="full" /><TextInput id="pp" label="السعر" type="number" min={0} value={f.price} onChange={(v) => setF({ ...f, price: Number(v) })} /><TextInput id="pq" label="الكمية" type="number" min={1} value={f.qty} onChange={(v) => setF({ ...f, qty: Number(v) })} /></div></Modal>}</div>);
}
function PricingPage({ trip, back, title }: { trip: Trip; back: () => void; title: string }) {
  const set = useTrip(trip); const toast = useToast(); const [p, setP] = useState(trip.prices); const [err, setErr] = useState('');
  const save = () => { if ([p.adult, p.child, p.infant].some((x) => !(x > 0))) return setErr('كل التسعيرات مطلوبة وأكبر من صفر'); set((t) => ({ ...t, prices: p })); setErr(''); toast('تم حفظ التسعيرات'); };
  return (<div><Back onBack={back} title={title} /><Alert kind="info">الأسعار لكل فرد حسب الفئة. تغيير السعر هنا لا يعدّل أسعار المسافرين المسجلين (قرار مفتوح).</Alert>{err && <Alert kind="error">{err}</Alert>}
    <div className="form-grid"><TextInput id="pa" label="بالغ" type="number" min={0} value={p.adult} onChange={(v) => setP({ ...p, adult: Number(v) })} /><TextInput id="pc" label="طفل" type="number" min={0} value={p.child} onChange={(v) => setP({ ...p, child: Number(v) })} /><TextInput id="pi" label="رضيع" type="number" min={0} value={p.infant} onChange={(v) => setP({ ...p, infant: Number(v) })} /></div>
    <div style={{ marginTop: 12 }}><Button onClick={save}>حفظ التسعيرات</Button></div></div>);
}
function NotesPage({ trip, back, title }: { trip: Trip; back: () => void; title: string }) {
  const set = useTrip(trip); const toast = useToast(); const confirm = useConfirm(); const [n, setN] = useState({ title: '', body: '' });
  return (<div><Back onBack={back} title={title} />
    <div className="card" style={{ marginBottom: 12 }}><h3>أعداد خارجية (للعرض فقط)</h3><div className="form-grid"><TextInput id="xf" label="مقاعد طيران خارجية" type="number" min={0} value={trip.extFlight} onChange={(v) => set((t) => ({ ...t, extFlight: Number(v) || 0 }))} /><TextInput id="xh" label="أسِرّة فندق خارجية" type="number" min={0} value={trip.extHotel} onChange={(v) => set((t) => ({ ...t, extHotel: Number(v) || 0 }))} /></div><small>لا تُضاف إلى سعة الشركة (إعداد تجريبي).</small></div>
    <div className="form-grid"><TextInput id="nt" label="عنوان الملاحظة" value={n.title} onChange={(v) => setN({ ...n, title: v })} /><TextArea id="nb" label="النص" value={n.body} onChange={(v) => setN({ ...n, body: v })} className="full" /></div>
    <Button disabled={!n.title.trim()} onClick={() => { set((t) => ({ ...t, notes: [...t.notes, { id: uid('n'), ...n }] })); setN({ title: '', body: '' }); toast('تمت إضافة الملاحظة'); }}>إضافة ملاحظة</Button>
    <div className="cards" style={{ marginTop: 12 }}>{trip.notes.map((x) => <div className="card note-box" key={x.id}><b>{x.title}</b><p>{x.body}</p><Button variant="ghost" size="sm" onClick={() => confirm({ title: 'حذف الملاحظة', text: 'هل تريد حذف هذه الملاحظة؟', label: 'حذف' }, () => { set((t) => ({ ...t, notes: t.notes.filter((y) => y.id !== x.id) })); toast('تم حذف الملاحظة'); })}>حذف</Button></div>)}</div></div>);
}
