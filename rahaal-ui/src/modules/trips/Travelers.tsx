import { useState } from 'react';
import { useData, uid } from '../../data/store';
import { Trip, Enrollment, Category, Customer } from '../../data/types';
import { tripEnrollments, travelerStatus, completeness, hasSeatFor, priceFor, transferCheck, tripHotels, roomError, Target } from '../../lib/compute';
import { money } from '../../lib/format';
import { DataTable, Column } from '../../components/ui/DataTable';
import { Tabs } from '../../components/ui/Tabs';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { TextInput } from '../../components/ui/Field';
import { useToast, useConfirm } from '../../components/ui/Toast';
export const emptyCustomer = (): Customer => ({ types: ['عمرة'], umrahExtra: '', hajjExtra: '', id: uid('c'), nameAr: '', nameEn: '', phone: '', phone2: '', nationalId: '', passportNo: '', passportExpiry: '', dob: '', gender: '', nationality: '', address: '', visaStatus: '', visaNo: '', docs: { passport: false, photo: false, nid: false, vaccine: false, contract: false }, docFiles: {}, notes: '' });
type Tab = 'trip' | 'groups' | 'portal';
export function Travelers({ trip }: { trip: Trip }) {
  const { data, update } = useData(); const toast = useToast(); const confirm = useConfirm(); const [tab, setTab] = useState<Tab>('trip');
  const [reg, setReg] = useState(false); const [xfer, setXfer] = useState<Enrollment | null>(null); const [det, setDet] = useState<Enrollment | null>(null);
  const rows = tripEnrollments(data, 'trip', trip.id); const cust = (e: Enrollment) => data.customers.find((c) => c.id === e.customerId)!;
  const cols: Column<Enrollment>[] = [
    { key: 'name', header: 'الاسم', sortable: true, render: (e) => <b>{cust(e)?.nameAr}</b>, sortValue: (e) => cust(e)?.nameAr ?? '', csv: (e) => cust(e)?.nameAr },
    { key: 'cat', header: 'الفئة', render: (e) => e.category, csv: (e) => e.category },
    { key: 'st', header: 'الحالة', render: (e) => <Badge>{travelerStatus(trip, e)}</Badge>, csv: (e) => travelerStatus(trip, e) },
    { key: 'cp', header: 'اكتمال البيانات', sortable: true, render: (e) => { const p = completeness(cust(e)).pct; return <Badge tone={p === 100 ? 'green' : 'amber'}>{`${p}%`}</Badge>; }, sortValue: (e) => completeness(cust(e)).pct, csv: (e) => String(completeness(cust(e)).pct) },
    { key: 'price', header: 'السعر', sortable: true, render: (e) => money(e.price), sortValue: (e) => e.price, csv: (e) => String(e.price) },
    { key: 'paid', header: 'المدفوع', render: (e) => money(e.paid), csv: (e) => String(e.paid), hidden: true },
    { key: 'act', header: '', render: (e) => <span className="row-actions"><Button size="sm" variant="soft" onClick={() => setDet(e)}>تفاصيل</Button><Button size="sm" variant="ghost" onClick={() => setXfer(e)}>نقل</Button></span> },
  ];
  const groupsReq = data.requests.filter((r) => r.target.type === 'trip' && r.target.id === trip.id);
  return (<div>
    <Tabs value={tab} onChange={setTab} tabs={[{ id: 'trip', label: `مسافرو الرحلة (${rows.length})` }, { id: 'groups', label: 'مجموعات بدون رحلة' }, { id: 'portal', label: `طلبات البوابة (${groupsReq.length})` }]} />
    {tab === 'trip' && <>{trip.flag === 'cancelled' && <Alert kind="warning">الرحلة ملغية؛ التسجيل الجديد موقوف.</Alert>}
      <div className="toolbar"><Button disabled={trip.flag === 'cancelled'} onClick={() => setReg(true)}>تسجيل مسافر</Button></div>
      <DataTable rows={rows} columns={cols} rowKey={(e) => e.id} selectable exportName={`travelers-${trip.code}`} emptyTitle="لا يوجد مسافرون" emptyHint="سجّل أول مسافر في هذه الرحلة."
        bulk={(sel, clear) => <Button size="sm" variant="danger" onClick={() => confirm({ title: 'حذف التسجيل', text: `سيتم حذف تسجيل ${sel.length} مسافر من الرحلة. العملاء يبقون في النظام.`, label: 'حذف' }, () => { update((d) => ({ ...d, enrollments: d.enrollments.filter((e) => !sel.some((s) => s.id === e.id)) })); clear(); toast('تم حذف التسجيل المحدد'); })}>حذف التسجيل</Button>} /></>}
    {tab === 'groups' && <div className="stack">{data.groups.map((g) => { const m = tripEnrollments(data, 'group', g.id); return <div key={g.id} className="card"><b>{g.name}</b> <small className="ltr">{g.code}</small> · {m.length} شخص<div>{m.map((e) => <Badge key={e.id} tone="">{cust(e)?.nameAr ?? ''}</Badge>)}</div>{m.map((e) => <Button key={e.id} size="sm" variant="soft" onClick={() => setXfer(e)}>نقل {cust(e)?.nameAr} لهذه الرحلة</Button>)}</div>; })}{data.groups.length === 0 && <div className="empty card"><b>لا توجد مجموعات</b></div>}</div>}
    {tab === 'portal' && <div className="stack">{groupsReq.length === 0 && <div className="empty card"><b>لا توجد طلبات</b></div>}{groupsReq.map((r) => <div className="card req" key={r.id}><b>{r.customerDraft.nameAr}</b> <span className="ltr">{r.customerDraft.phone}</span> <Badge>{r.status}</Badge>
      {r.status === 'جديد' && <span className="row-actions"><Button size="sm" onClick={() => { update((d) => { const c = { ...emptyCustomer(), ...r.customerDraft, id: uid('c') } as Customer; return { ...d, customers: [...d.customers, c], requests: d.requests.map((x) => x.id === r.id ? { ...x, status: 'معتمد' } : x), enrollments: [...d.enrollments, mkEnrollment(c.id, trip, 'بالغ', true)] }; }); toast('تم اعتماد الطلب وتسجيل المسافر'); }}>اعتماد</Button><Button size="sm" variant="danger" onClick={() => { update((d) => ({ ...d, requests: d.requests.map((x) => x.id === r.id ? { ...x, status: 'مرفوض', reason: 'مرفوض من الموظف' } : x) })); toast('تم رفض الطلب'); }}>رفض</Button></span>}</div>)}</div>}
    {reg && <Register trip={trip} onClose={() => setReg(false)} />}
    {xfer && <Transfer e={xfer} onClose={() => setXfer(null)} defaultTrip={trip.id} />}
    {det && <Details e={det} trip={trip} onClose={() => setDet(null)} />}
  </div>);
}
export const mkEnrollment = (customerId: string, trip: Trip, category: Category, approved: boolean): Enrollment => ({ id: uid('e'), customerId, container: { type: 'trip', id: trip.id }, supervisorId: '', category, price: priceFor(trip, category), priceOverride: false, countsCapacity: category !== 'رضيع', flightId: '', stays: [], family: { kind: 'فردي', headId: '', relation: '' }, paid: 0, approved, note: '' });
function Register({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const { data, update } = useData(); const toast = useToast(); const [existing, setExisting] = useState(''); const [c, setC] = useState(emptyCustomer()); const [cat, setCat] = useState<Category>('بالغ'); const [err, setErr] = useState<Record<string, string>>({});
  const enrolled = new Set(tripEnrollments(data, 'trip', trip.id).map((e) => e.customerId));
  const save = () => { const e: Record<string, string> = {}; let cid = existing;
    if (!existing) { if (!c.nameAr.trim()) e.nameAr = 'الاسم مطلوب'; if (!/^[0-9+\s-]{8,}$/.test(c.phone)) e.phone = 'رقم هاتف صالح مطلوب'; if (data.customers.some((x) => x.phone === c.phone.trim() && c.phone)) e.phone = 'هذا الرقم مسجل لعميل موجود؛ اخترْه من القائمة'; }
    else if (enrolled.has(existing)) e.ex = 'هذا العميل مسجل بالفعل في الرحلة';
    if (!hasSeatFor(data, trip) && cat !== 'رضيع') e.seat = 'لا توجد مقاعد طيران متاحة';
    setErr(e); if (Object.keys(e).length) return;
    const nc = existing ? null : { ...c, nameAr: c.nameAr.trim(), phone: c.phone.trim() }; if (nc) cid = nc.id;
    update((d) => ({ ...d, customers: nc ? [...d.customers, nc] : d.customers, enrollments: [...d.enrollments, mkEnrollment(cid, trip, cat, true)] })); toast('تم تسجيل المسافر'); onClose(); };
  return (<Modal title="تسجيل مسافر" confirmLabel="تسجيل" onConfirm={save} onClose={onClose}>
    {err.seat && <Alert kind="error">{err.seat}</Alert>}<Alert kind="info">الحد الأدنى للتسجيل: الاسم والهاتف. باقي البيانات والمستندات تكتمل لاحقاً وتظهر نسبة الاكتمال.</Alert>
    <div className="form-grid"><Select id="rx" label="عميل موجود (اختياري)" value={existing} onChange={setExisting} searchable allowClear placeholder="ابحث بالاسم أو الهاتف" error={err.ex} className="full" options={data.customers.map((x) => ({ value: x.id, label: x.nameAr, sub: x.phone }))} />
      {!existing && <><TextInput id="rn" label="الاسم بالعربية" required value={c.nameAr} onChange={(v) => setC({ ...c, nameAr: v })} error={err.nameAr} /><TextInput id="rp" label="الهاتف" required ltr value={c.phone} onChange={(v) => setC({ ...c, phone: v })} error={err.phone} /></>}
      <Select id="rc" label="الفئة" value={cat} onChange={(v) => setCat(v as Category)} options={['بالغ', 'طفل', 'رضيع'].map((x) => ({ value: x, label: `${x} · ${money(priceFor(trip, x as Category))}` }))} hint="الرضيع لا يُحسب على مقاعد الطيران (إعداد تجريبي)" /></div></Modal>);
}
function Transfer({ e, onClose, defaultTrip }: { e: Enrollment; onClose: () => void; defaultTrip: string }) {
  const { data, update } = useData(); const toast = useToast(); const [to, setTo] = useState(e.container.type === 'trip' && e.container.id === defaultTrip ? '' : `trip:${defaultTrip}`);
  const target: Target | null = to ? { type: to.startsWith('trip:') ? 'trip' : 'group', id: to.split(':')[1] } : null; const chk = target ? transferCheck(data, e, target) : null;
  const name = data.customers.find((c) => c.id === e.customerId)?.nameAr;
  const go = () => { if (!target || !chk?.ok) return; update((d) => ({ ...d, enrollments: d.enrollments.map((x) => x.id === e.id ? { ...x, container: target, price: chk.newPrice, stays: [], flightId: '' } : x), settlements: [...d.settlements, { id: uid('s'), enrollmentId: e.id, from: `${e.container.type}:${e.container.id}`, to: to, oldPrice: chk.oldPrice, newPrice: chk.newPrice, diff: chk.diff, at: new Date().toISOString() }] })); toast('تم النقل'); onClose(); };
  return (<Modal title={`نقل ${name}`} confirmLabel="تأكيد النقل" confirmDisabled={!chk?.ok} onConfirm={go} onClose={onClose}>
    <Select id="xt" label="الوجهة" value={to} onChange={setTo} options={[...data.trips.map((t) => ({ value: 'trip:' + t.id, label: t.name })), ...data.groups.map((g) => ({ value: 'group:' + g.id, label: 'مجموعة: ' + g.name }))]} />
    {chk && !chk.ok && <Alert kind="error">{chk.error}</Alert>}
    {chk?.ok && <Alert kind={chk.diff ? 'warning' : 'info'}>السعر القديم {money(chk.oldPrice)} · الجديد {money(chk.newPrice)} · الفرق {money(chk.diff)}. الغرف الحالية تُفرغ ويُعاد توزيعها.</Alert>}</Modal>);
}
function Details({ e, trip, onClose }: { e: Enrollment; trip: Trip; onClose: () => void }) {
  const { data, update } = useData(); const toast = useToast(); const c = data.customers.find((x) => x.id === e.customerId)!; const cp = completeness(c); const hs = tripHotels(data, trip);
  const [ag, setAg] = useState(''); const [rt, setRt] = useState('4'); const [rn, setRn] = useState(''); const [er, setEr] = useState('');
  const addStay = () => { const stay = { agreementId: ag, roomType: Number(rt), roomNo: rn }; const m = roomError(data, e, stay); setEr(m); if (m) return; update((d) => ({ ...d, enrollments: d.enrollments.map((x) => x.id === e.id ? { ...x, stays: [...x.stays, stay] } : x) })); toast('تم تعيين الغرفة'); onClose(); };
  const toggle = (k: keyof Customer['docs']) => update((d) => ({ ...d, customers: d.customers.map((x) => x.id === c.id ? { ...x, docs: { ...x.docs, [k]: !x.docs[k] } } : x) }));
  const L: Record<string, string> = { passport: 'الجواز', photo: 'الصورة', nid: 'الهوية', vaccine: 'التطعيم', contract: 'العقد' };
  return (<Modal title={c.nameAr} hideConfirm onClose={onClose} wide><div className="kv"><span>الهاتف</span><b className="ltr">{c.phone}</b><span>الحالة</span><b>{travelerStatus(trip, e)}</b><span>السعر / المدفوع</span><b>{money(e.price)} / {money(e.paid)}</b><span>اكتمال البيانات</span><b>{cp.pct}%</b></div>
    <div className="progress" aria-label="اكتمال"><i style={{ width: cp.pct + '%' }} /></div>{cp.missing.length > 0 && <p style={{ color: 'var(--muted)' }}>الناقص: {cp.missing.join('، ')}</p>}
    <h4>المستندات</h4><div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{Object.keys(L).map((k) => <label className="check" key={k}><input type="checkbox" checked={c.docs[k as keyof Customer['docs']]} onChange={() => toggle(k as keyof Customer['docs'])} />{L[k]}</label>)}</div>
    <h4>الغرف</h4>{e.stays.map((s, i) => <div key={i}>{hs.find((h) => h.id === s.agreementId)?.name} · غرفة {s.roomNo} ({s.roomType})</div>)}
    {hs.length === 0 ? <Alert kind="info">اربط فندقاً بالرحلة لتعيين الغرف.</Alert> : <div className="form-grid">{er && <Alert kind="error">{er}</Alert>}<Select id="sa" label="الاتفاقية" value={ag} onChange={setAg} options={hs.map((h) => ({ value: h.id, label: `${h.name} (${h.city})` }))} /><Select id="st" label="نوع الغرفة" value={rt} onChange={setRt} options={[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n} أشخاص` }))} /><TextInput id="sr" label="رقم الغرفة" value={rn} onChange={setRn} /><Button onClick={addStay} disabled={!ag}>تعيين</Button></div>}</Modal>);
}
