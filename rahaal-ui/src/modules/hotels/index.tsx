import { useState } from 'react';
import { PageProps } from '../../App';
import { useData, uid } from '../../data/store';
import { AppData, City, HotelAgreement } from '../../data/types';
import { agreementCapacity, agreementRoomCount, linkedTrips, tripEnrollments } from '../../lib/compute';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { DatePicker } from '../../components/ui/DatePicker';
import { TextInput } from '../../components/ui/Field';
import { Icon } from '../../components/ui/Icon';
import { useToast } from '../../components/ui/Toast';
export const crumbs = (seg: string[], data: AppData) => seg[1] ? [{ label: 'الفنادق', path: '/hotels' }, { label: data.hotels.find((h) => h.id === seg[1])?.name ?? 'غير موجودة' }] : [{ label: 'الفنادق' }];
const TYPES = [[1, 'الغرف العادية (الفردية)'], [2, 'الغرف الثنائية'], [3, 'الغرف الثلاثية'], [4, 'الغرف الرباعية'], [5, 'الغرف الخماسية'], [6, 'الغرف السداسية'], [7, 'الغرف السباعية']] as const;
const booked = (d: AppData, a: HotelAgreement) => { let n = 0; d.trips.filter((t) => t.hotelIds.includes(a.id)).forEach((t) => { n += tripEnrollments(d, 'trip', t.id).filter((e) => e.countsCapacity && e.stays.some((s) => s.agreementId === a.id)).length; }); return n; };
const blank = (): HotelAgreement => ({ id: uid('h'), hotel: '', city: 'مكة', name: '', start: '', end: '', contact: '', contractImage: '', rooms: {} });
export default function Hotels({ seg, go }: PageProps) {
  const { data, update } = useData(); const toast = useToast();
  const [form, setForm] = useState<HotelAgreement | null>(null); const [isNew, setIsNew] = useState(true); const [err, setErr] = useState<Record<string, string>>({}); const [del, setDel] = useState('');
  const hs = data.hotels; const cap = hs.reduce((a, h) => a + agreementCapacity(h), 0); const bk = hs.reduce((a, h) => a + booked(data, h), 0);
  const [city, setCity] = useState(''); const [q, setQ] = useState('');
  const open = (h: HotelAgreement, n: boolean) => { setIsNew(n); setErr({}); setForm({ ...h, rooms: { ...h.rooms } }); };
  const save = () => { if (!form) return; const e: Record<string, string> = {};
    if (!form.hotel.trim()) e.hotel = 'اسم الفندق مطلوب'; if (!form.name.trim()) e.name = 'اسم الاتفاقية مطلوب'; else if (hs.some((h) => h.id !== form.id && h.name === form.name.trim())) e.name = 'اسم الاتفاقية مستخدم';
    if (!form.start) e.start = 'تاريخ البداية مطلوب'; if (!form.end) e.end = 'تاريخ النهاية مطلوب'; if (form.start && form.end && form.end < form.start) e.end = 'النهاية قبل البداية';
    if (agreementRoomCount(form) === 0) e.rooms = 'أدخل عدد غرف واحد على الأقل';
    setErr(e); if (Object.keys(e).length) return;
    update((d) => ({ ...d, hotels: isNew ? [form, ...d.hotels] : d.hotels.map((h) => h.id === form.id ? form : h) })); setForm(null); toast(isNew ? 'تم إنشاء الاتفاقية، وهي متاحة الآن للاختيار من الرحلات' : 'تم حفظ التعديل'); };
  const upload = (f?: File) => { if (!f) return; if (!f.type.startsWith('image/')) { setErr((x) => ({ ...x, img: 'الملف لازم يكون صورة' })); return; } const r = new FileReader(); r.onload = () => { setForm((x) => x && { ...x, contractImage: String(r.result) }); setErr((x) => ({ ...x, img: '' })); }; r.readAsDataURL(f); };
  const modal = form && (<Modal wide title={isNew ? 'إنشاء اتفاقية فندق' : 'تعديل الاتفاقية'} confirmLabel="حفظ" onConfirm={save} onClose={() => setForm(null)}>
    {Object.values(err).some(Boolean) && <Alert kind="error">راجع الحقول المظللة.</Alert>}
    <div className="form-grid"><TextInput id="hn" label="اسم الفندق" required value={form.hotel} onChange={(v) => setForm({ ...form, hotel: v })} error={err.hotel} />
      <Select id="hc" label="المدينة (مكة أو المدينة)" value={form.city} onChange={(v) => setForm({ ...form, city: v as City })} options={[{ value: 'مكة', label: 'مكة' }, { value: 'المدينة', label: 'المدينة' }]} />
      <TextInput id="ha" label="اسم الاتفاقية" required value={form.name} onChange={(v) => setForm({ ...form, name: v })} error={err.name} />
      <TextInput id="hct" label="مسؤول التواصل للفندق" value={form.contact} onChange={(v) => setForm({ ...form, contact: v })} />
      <DatePicker id="hs" label="تاريخ بداية الحجز" required value={form.start} onChange={(v) => setForm({ ...form, start: v })} error={err.start} />
      <DatePicker id="he" label="تاريخ نهاية الحجز" required value={form.end} onChange={(v) => setForm({ ...form, end: v })} error={err.end} /></div>
    <h4>عدد الغرف حسب النوع</h4><div className="form-grid">{TYPES.map(([n, l]) => <TextInput key={n} id={'rt' + n} label={l} type="number" min={0} value={form.rooms[n] ?? 0} onChange={(v) => setForm({ ...form, rooms: { ...form.rooms, [n]: Math.max(0, Number(v) || 0) } })} />)}</div>
    {err.rooms && <small style={{ color: 'var(--red)' }}>{err.rooms}</small>}
    <div className="kv"><span>عدد الغرف</span><b>{agreementRoomCount(form)}</b><span>سعة الأفراد (تُحسب تلقائيًا: عدد الغرف × سعة النوع)</span><b>{agreementCapacity(form)}</b></div>
    <h4>صورة العقد</h4><input type="file" accept="image/*" onChange={(e) => upload(e.target.files?.[0])} />{err.img && <small style={{ color: 'var(--red)' }}>{err.img}</small>}
    {form.contractImage && <img src={form.contractImage} alt="صورة العقد" style={{ maxWidth: '100%', maxHeight: 200, marginTop: 8, borderRadius: 8 }} />}</Modal>);
  const h = seg[1] ? hs.find((x) => x.id === seg[1]) : null;
  if (seg[1]) { if (!h) return <div className="empty card"><b>الاتفاقية غير موجودة</b></div>; const b = booked(data, h); const trips = linkedTrips(data, 'hotelIds', h.id);
    return (<div><div className="page-head"><Button variant="ghost" onClick={() => go('/hotels')}>‹ كل الاتفاقيات</Button><div className="grow"><h1>{h.name}</h1><p>{h.hotel} · {h.city}</p></div><Button variant="soft" onClick={() => open(h, false)}><Icon name="edit" /> تعديل</Button><Button variant="ghost" onClick={() => setDel(h.id)}><Icon name="trash" /> حذف</Button></div>
      <div className="row2"><div className="card"><h3>البيانات</h3><div className="kv"><span>اسم الفندق</span><b>{h.hotel}</b><span>المدينة</span><b>{h.city}</b><span>اسم الاتفاقية</span><b>{h.name}</b><span>سعة الأفراد</span><b>{agreementCapacity(h)}</b><span>المحجوز</span><b>{b}</b><span>المتاح</span><b>{agreementCapacity(h) - b}</b><span>عدد الغرف</span><b>{agreementRoomCount(h)}</b>{TYPES.map(([n, l]) => [<span key={'a'+n}>{l}</span>,<b key={'b'+n}>{h.rooms[n] ?? 0}</b>])}<span>بداية الحجز</span><b>{h.start}</b><span>نهاية الحجز</span><b>{h.end}</b><span>مسؤول التواصل</span><b>{h.contact || '—'}</b></div></div>
        <div className="card"><h3>صورة العقد</h3>{h.contractImage ? <img src={h.contractImage} alt="العقد" style={{ maxWidth: '100%', borderRadius: 8 }} /> : <p style={{ color: 'var(--muted)' }}>لم تُرفع صورة العقد بعد.</p>}</div></div>
      <div className="card" style={{ marginTop: 14 }}><h3>الرحلات المرتبطة</h3>{trips.length === 0 ? <p style={{ color: 'var(--muted)' }}>لا توجد رحلات مرتبطة.</p> : <div className="cards">{trips.map((t) => <div key={t.id} className="card"><b>{t.name}</b> <span className="ltr">{t.code}</span><div><Button size="sm" variant="soft" onClick={() => go('/trips/' + t.id + '/settings')}>الذهاب إلى الرحلة</Button></div></div>)}</div>}</div>
      {modal}{del && <Modal title="حذف الاتفاقية" danger confirmLabel="حذف" onConfirm={() => { update((d) => ({ ...d, hotels: d.hotels.filter((x) => x.id !== del), trips: d.trips.map((t) => ({ ...t, hotelIds: t.hotelIds.filter((i) => i !== del) })) })); setDel(''); go('/hotels'); toast('تم حذف الاتفاقية'); }} onClose={() => setDel('')}>{trips.length > 0 ? <Alert kind="warning">الاتفاقية مرتبطة بـ {trips.length} رحلة وسيتم فك ارتباطها.</Alert> : <p>حذف هذه الاتفاقية؟</p>}</Modal>}</div>); }
  const list = hs.filter((x) => (!city || x.city === city) && (!q || (x.hotel + x.name).includes(q)));
  const stats = [['إجمالي الاتفاقيات', hs.length], ['إجمالي عدد الغرف', hs.reduce((a, x) => a + agreementRoomCount(x), 0)], ['إجمالي سعة الأفراد', cap], ['المحجوز', bk], ['المتاح', cap - bk], ['اتفاقيات مكة / المدينة', hs.filter((x) => x.city === 'مكة').length + ' / ' + hs.filter((x) => x.city === 'المدينة').length]] as const;
  return (<div><div className="page-head"><div className="grow"><h1>الفنادق</h1><p>اتفاقيات الفنادق التي تُختار من موديول الرحلات.</p></div><Button onClick={() => open(blank(), true)}><Icon name="plus" /> إنشاء اتفاقية</Button></div>
    <div className="stats">{stats.map(([l, v]) => <div key={l} className="stat"><b>{v}</b><span>{l}</span></div>)}</div>
    <div className="toolbar"><div className="selectwrap"><TextInput id="hq" label="" placeholder="بحث باسم الفندق أو الاتفاقية" value={q} onChange={setQ} /></div><div className="selectwrap"><Select id="hf" label="" value={city} onChange={setCity} allowClear placeholder="المدينة: الكل" options={[{ value: 'مكة', label: 'مكة' }, { value: 'المدينة', label: 'المدينة' }]} /></div></div>
    {hs.length === 0 ? <div className="empty card"><b>لا توجد اتفاقيات</b>ابدأ بإنشاء أول اتفاقية.</div> : list.length === 0 ? <div className="empty card"><b>لا نتائج</b></div> :
      <div className="cards">{list.map((a) => { const b = booked(data, a); return (<div key={a.id} className="card"><div style={{ display: 'flex', justifyContent: 'space-between' }}><b style={{ fontSize: 16 }}>{a.name}</b><Badge>{a.city}</Badge></div><span style={{ color: 'var(--muted)' }}>{a.hotel}</span>
        <div className="kv"><span>السعة الإجمالية</span><b>{agreementCapacity(a)}</b><span>الأماكن المحجوزة</span><b>{b}</b><span>الأماكن المتاحة</span><b>{agreementCapacity(a) - b}</b><span>عدد الغرف</span><b>{agreementRoomCount(a)}</b><span>من</span><b>{a.start}</b><span>إلى</span><b>{a.end}</b></div>
        <Button variant="soft" onClick={() => go('/hotels/' + a.id)}>فتح الصفحة الشخصية</Button></div>); })}</div>}{modal}</div>);
}
