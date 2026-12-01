import { useMemo, useState } from 'react';
import { useData, uid } from '../../data/store';
import { Trip, TripKind, Tier } from '../../data/types';
import { displayStatus, tripEnrollments } from '../../lib/compute';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { TextArea, TextInput } from '../../components/ui/Field';
import { useToast } from '../../components/ui/Toast';
import { Icon } from '../../components/ui/Icon';
import { Alert } from '../../components/ui/Alert';
import { Tabs } from '../../components/ui/Tabs';
export type TripsView = 'all' | 'trial' | 'dashboard';

const STATUSES = ['قيد التجهيز - غير مكتملة', 'قيد التجهيز - مكتملة', 'نشطة', 'منتهية', 'ملغية', 'تجريبية'];
const nextCode = (n: number, trial: boolean) => `${trial ? 'TR-T' : 'TR-' + new Date().getFullYear() + '-'}${String(n).padStart(3, '0')}`;

export function TripsHome({ go, query, openNew, view = 'all' }: { go: (p: string) => void; query: string; openNew: '' | '1' | 'trial'; view?: TripsView }) {
  const { data, update } = useData(); const toast = useToast();
  const [kind, setKind] = useState(''); const [tier, setTier] = useState(''); const [status, setStatus] = useState(''); const [q, setQ] = useState(query);
  const [create, setCreate] = useState<'' | 'real' | 'trial'>(openNew === '1' ? 'real' : openNew === 'trial' ? 'trial' : '');
  const list = useMemo(() => data.trips.filter((t) => (view !== 'trial' || t.flag === 'trial') && (!kind || t.kind === kind) && (!tier || t.tier === tier) && (!status || displayStatus(t) === status) && (!q || (t.name + t.code).includes(q))), [data.trips, kind, tier, status, q, view]);
  const real = data.trips.filter((t) => t.flag !== 'trial');
  const stats = [{ l: 'رحلات عادية', v: real.filter((t) => t.tier === 'عادية').length }, { l: 'رحلات VIP', v: real.filter((t) => t.tier === 'VIP').length }, { l: 'رحلات الحج', v: real.filter((t) => t.kind === 'حج').length }, { l: 'رحلات العمرة', v: real.filter((t) => t.kind === 'عمرة').length }];
  const section = (title: string, k: TripKind) => { const items = list.filter((t) => t.kind === k); return (<section aria-label={title}><h2 className="sec-title">{title} <small>{items.length}</small></h2>
    {items.length === 0 ? <div className="empty card"><b>لا توجد رحلات</b>لا نتائج في هذا القسم مع الفلاتر الحالية.</div> : <div className="cards">{items.map((t) => <TripCard key={t.id} t={t} go={go} />)}</div>}</section>); };
  return (
    <div>
      <div className="page-head"><div className="grow"><h1>إدارة الرحلات</h1><p>رحلات الحج والعمرة، إعدادها ومتابعتها وتسجيل المسافرين.</p></div>
        <Button variant="soft" onClick={() => setCreate('trial')}>رحلة تجريبية</Button><Button onClick={() => setCreate('real')}><Icon name="plus" /> إضافة رحلة</Button></div>
      <Tabs value={view} onChange={(v) => go('/trips' + (v === 'all' ? '' : '?view=' + v))} tabs={[{ id: 'all' as TripsView, label: 'كل الرحلات' }, { id: 'trial' as TripsView, label: 'الرحلات التجريبية' }, { id: 'dashboard' as TripsView, label: 'لوحة المتابعة العامة' }]} />
      {view === 'dashboard' ? <Dashboard go={go} /> : view === 'trial' ? <TrialList list={list} q={q} setQ={setQ} go={go} onNew={() => setCreate('trial')} /> : <>
      <div className="stats" aria-label="إحصائيات">{stats.map((s) => <div key={s.l} className="stat"><b>{s.v}</b><span>{s.l}</span></div>)}</div>
      <div className="stats" aria-label="توزيع الحالات">{STATUSES.map((s) => <button key={s} className="stat" style={{ textAlign: 'start', cursor: 'pointer', borderColor: status === s ? 'var(--primary)' : undefined }} aria-pressed={status === s} onClick={() => setStatus(status === s ? '' : s)}><b>{data.trips.filter((t) => displayStatus(t) === s).length}</b><span>{s}</span></button>)}</div>
      <div className="toolbar"><input className="control search" aria-label="بحث بالاسم أو الكود" placeholder="بحث باسم الرحلة أو كودها" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="selectwrap"><Select id="f-kind" label="" value={kind} onChange={setKind} placeholder="النوع: الكل" allowClear options={[{ value: 'حج', label: 'حج' }, { value: 'عمرة', label: 'عمرة' }]} /></div>
        <div className="selectwrap"><Select id="f-tier" label="" value={tier} onChange={setTier} placeholder="المستوى: الكل" allowClear options={[{ value: 'عادية', label: 'عادية' }, { value: 'VIP', label: 'VIP' }]} /></div>
        <div className="selectwrap"><Select id="f-status" label="" value={status} onChange={setStatus} placeholder="الحالة: الكل" allowClear options={STATUSES.map((s) => ({ value: s, label: s }))} /></div>
        {(kind || tier || status || q) && <Button variant="ghost" onClick={() => { setKind(''); setTier(''); setStatus(''); setQ(''); }}>مسح الفلاتر</Button>}</div>
      {data.trips.length === 0 ? <div className="empty card"><b>لا توجد رحلات بعد</b>ابدأ بإضافة أول رحلة.<div style={{ marginTop: 12 }}><Button onClick={() => setCreate('real')}>إضافة رحلة</Button></div></div> : <>{section('رحلات العمرة', 'عمرة')}{section('رحلات الحج', 'حج')}</>}
      </>}
      {create && <CreateTrip trial={create === 'trial'} onClose={() => setCreate('')} onCreate={(t) => { update((d) => ({ ...d, trips: [t, ...d.trips] })); setCreate(''); toast(t.flag === 'trial' ? 'تم إنشاء الرحلة التجريبية' : 'تم إنشاء الرحلة. أكمل إعداداتها من صفحة التفاصيل.'); go('/trips/' + t.id + '/settings'); }} count={data.trips.length + 1} />}
    </div>
  );
}
function TripCard({ t, go }: { t: Trip; go: (p: string) => void }) {
  const { data } = useData(); const st = displayStatus(t); const n = tripEnrollments(data, 'trip', t.id).length;
  return (<button className="trip-card" onClick={() => go('/trips/' + t.id + '/settings')} aria-label={`فتح ${t.name}`}>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><b style={{ fontSize: 16 }}>{t.name}</b><Badge>{st}</Badge></div>
    <span className="ltr" style={{ color: 'var(--muted)' }}>{t.code}</span>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><Badge tone="blue">{t.kind}</Badge><Badge tone="">{t.tier}</Badge>{t.flag === 'trial' && <Badge tone="violet">للتجميع فقط</Badge>}</div>
    <small style={{ color: 'var(--muted)' }}>{t.startDate ? `${t.startDate} ← ${t.endDate}` : 'التواريخ لم تُحدد بعد'} · {n} مسجل</small><span className="link" style={{ textDecoration: 'none' }}>تفاصيل الرحلة ›</span></button>);
}
function CreateTrip({ trial, onClose, onCreate, count }: { trial: boolean; onClose: () => void; onCreate: (t: Trip) => void; count: number }) {
  const [name, setName] = useState(''); const [desc, setDesc] = useState(''); const [kind, setKind] = useState<TripKind>('عمرة'); const [tier, setTier] = useState<Tier>('عادية'); const [err, setErr] = useState('');
  const submit = () => { if (!name.trim()) { setErr('اسم الرحلة مطلوب'); return; }
    onCreate({ id: uid('t'), code: nextCode(count, trial), name: name.trim(), description: desc.trim(), kind, tier, flag: trial ? 'trial' : 'normal', startDate: '', endDate: '', warnDays: 30, flightIds: [], hotelIds: [], supervisorIds: [], pickup: '', transports: [], events: [], purchases: [], prices: { adult: 0, child: 0, infant: 0 }, extFlight: 0, extHotel: 0, notes: [] }); };
  return (<Modal title={trial ? 'إنشاء رحلة تجريبية' : 'إنشاء رحلة'} confirmLabel="حفظ وإنشاء" onConfirm={submit} onClose={onClose}>
    {trial ? <Alert kind="info">رحلة تجريبية لتجميع الأشخاص فقط. لا تُحسب ضمن إحصائيات الرحلات التشغيلية ولا تتحول تلقائياً إلى رحلة تشغيلية.</Alert> : <Alert kind="info">الاسم والوصف فقط الآن. التواريخ والطيران والفنادق تُستكمل من إعدادات الرحلة. الكود يُولد تلقائياً (إعداد تجريبي قابل للتعديل).</Alert>}
    <div className="form-grid"><TextInput id="tn" label="اسم الرحلة" required value={name} onChange={(v) => { setName(v); setErr(''); }} error={err} className="full" />
      <TextArea id="td" label="الوصف" value={desc} onChange={setDesc} className="full" />
      <Select id="tk" label="نوع الرحلة" value={kind} onChange={(v) => setKind(v as TripKind)} options={[{ value: 'عمرة', label: 'عمرة' }, { value: 'حج', label: 'حج' }]} />
      <Select id="tt" label="المستوى" value={tier} onChange={(v) => setTier(v as Tier)} hint="«عادية» و«اقتصادية» اسمان لنفس المستوى حتى يُحسم القرار" options={[{ value: 'عادية', label: 'عادية' }, { value: 'VIP', label: 'VIP' }]} /></div></Modal>);
}

function Dashboard({ go }: { go: (p: string) => void }) {
  const { data } = useData();
  const groups = STATUSES.map((s) => ({ s, items: data.trips.filter((t) => displayStatus(t) === s) }));
  return (<div>
    <div className="stats" aria-label="توزيع الرحلات حسب الحالة">{groups.map((g) => <div key={g.s} className="stat"><b>{g.items.length}</b><span>{g.s}</span></div>)}</div>
    {data.trips.length === 0 ? <div className="empty card"><b>لا توجد رحلات بعد</b>تظهر هنا الرحلات مجمعة حسب حالتها.</div> : groups.filter((g) => g.items.length).map((g) => (<section key={g.s} aria-label={g.s}><h2 className="sec-title">{g.s} <small>{g.items.length}</small></h2><div className="cards">{g.items.map((t) => <TripCard key={t.id} t={t} go={go} />)}</div></section>))}
  </div>);
}
function TrialList({ list, q, setQ, go, onNew }: { list: Trip[]; q: string; setQ: (v: string) => void; go: (p: string) => void; onNew: () => void }) {
  return (<div>
    <Alert kind="info">الرحلات التجريبية لتجميع الأشخاص فقط، ولا تُحسب ضمن إحصائيات الرحلات التشغيلية.</Alert>
    <div className="toolbar"><input className="control search" aria-label="بحث بالاسم أو الكود" placeholder="بحث باسم الرحلة أو كودها" value={q} onChange={(e) => setQ(e.target.value)} /></div>
    {list.length === 0 ? <div className="empty card"><b>لا توجد رحلات تجريبية</b>ابدأ بإنشاء رحلة تجريبية لتجميع الأشخاص.<div style={{ marginTop: 12 }}><Button onClick={onNew}>رحلة تجريبية</Button></div></div> : <div className="cards">{list.map((t) => <TripCard key={t.id} t={t} go={go} />)}</div>}
  </div>);
}
