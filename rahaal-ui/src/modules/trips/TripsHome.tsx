import { useMemo, useState } from 'react';
import { useData, uid } from '../../data/store';
import { Trip, TripKind, Tier } from '../../data/types';
import { displayStatus, tripEnrollments } from '../../lib/compute';
import { toGregorian } from '../../lib/dates';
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
const TONE: Record<string, string> = { 'قيد التجهيز - غير مكتملة': 'amber', 'قيد التجهيز - مكتملة': 'blue', 'نشطة': 'green', 'منتهية': 'grey', 'ملغية': 'red', 'تجريبية': 'violet' };
const nextCode = (n: number, trial: boolean) => `${trial ? 'TR-T' : 'TR-' + new Date().getFullYear() + '-'}${String(n).padStart(3, '0')}`;

export function TripsHome({ go, query, openNew, view = 'all' }: { go: (p: string) => void; query: string; openNew: '' | '1' | 'trial'; view?: TripsView }) {
  const { data, update } = useData(); const toast = useToast();
  const [kind, setKind] = useState(''); const [tier, setTier] = useState(''); const [status, setStatus] = useState(''); const [q, setQ] = useState(query);
  const [create, setCreate] = useState<'' | 'real' | 'trial'>(openNew === '1' ? 'real' : openNew === 'trial' ? 'trial' : '');
  const list = useMemo(() => data.trips.filter((t) => (view !== 'trial' || t.flag === 'trial') && (!kind || t.kind === kind) && (!tier || t.tier === tier) && (!status || displayStatus(t) === status) && (!q || (t.name + t.code).includes(q))), [data.trips, kind, tier, status, q, view]);
  const real = data.trips.filter((t) => t.flag !== 'trial');
  const countOf = (s: string) => data.trips.filter((t) => displayStatus(t) === s).length;
  const stats = [
    { l: 'رحلات عادية', v: real.filter((t) => t.tier === 'عادية').length, tone: 'primary', on: tier === 'عادية', act: () => setTier(tier === 'عادية' ? '' : 'عادية') },
    { l: 'رحلات VIP', v: real.filter((t) => t.tier === 'VIP').length, tone: 'green', on: tier === 'VIP', act: () => setTier(tier === 'VIP' ? '' : 'VIP') },
    { l: 'رحلات الحج', v: real.filter((t) => t.kind === 'حج').length, tone: 'blue', on: kind === 'حج', act: () => setKind(kind === 'حج' ? '' : 'حج') },
    { l: 'رحلات العمرة', v: real.filter((t) => t.kind === 'عمرة').length, tone: 'amber', on: kind === 'عمرة', act: () => setKind(kind === 'عمرة' ? '' : 'عمرة') },
    ...STATUSES.map((s) => ({ l: s, v: countOf(s), tone: TONE[s] ?? 'grey', on: status === s, act: () => setStatus(status === s ? '' : s) })),
  ];
  const filtered = kind || tier || status || q;
  const clear = () => { setKind(''); setTier(''); setStatus(''); setQ(''); };
  return (
    <div className={`trips-compact ${view === 'dashboard' ? 'is-flow' : ''}`}>
      <div className="tc-head"><div className="tc-titles"><h1>إدارة الرحلات</h1><span className="tc-desc">رحلات الحج والعمرة، إعدادها ومتابعتها وتسجيل المسافرين.</span></div>
        <div className="tc-actions"><Button variant="soft" size="sm" onClick={() => setCreate('trial')}>رحلة تجريبية</Button><Button size="sm" onClick={() => setCreate('real')}><Icon name="plus" size={16} /> إضافة رحلة</Button></div></div>
      <Tabs value={view} onChange={(v) => go('/trips' + (v === 'all' ? '' : '?view=' + v))} tabs={[{ id: 'all' as TripsView, label: 'كل الرحلات' }, { id: 'trial' as TripsView, label: 'الرحلات التجريبية' }, { id: 'dashboard' as TripsView, label: 'لوحة المتابعة العامة' }]} />
      {view === 'dashboard' ? <Dashboard go={go} /> : view === 'trial' ? (
        <div className="tc-body">
          <Alert kind="info">الرحلات التجريبية لتجميع الأشخاص فقط، ولا تُحسب ضمن إحصائيات الرحلات التشغيلية.</Alert>
          <div className="trips-filters"><input className="control search" aria-label="بحث بالاسم أو الكود" placeholder="بحث باسم الرحلة أو كودها" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <TripTable rows={list} go={go} emptyTitle="لا توجد رحلات تجريبية" emptyHint="ابدأ بإنشاء رحلة تجريبية لتجميع الأشخاص." onNew={() => setCreate('trial')} />
        </div>
      ) : (
        <div className="tc-body">
          <div className="kpi-row" aria-label="إحصائيات الرحلات">{stats.map((s) => (
            <button key={s.l} type="button" className={`kpi tone-${s.tone}`} aria-pressed={s.on} title={`تصفية: ${s.l}`} onClick={s.act}><b>{s.v}</b><span>{s.l}</span></button>))}</div>
          <div className="trips-filters">
            <input className="control search" aria-label="بحث بالاسم أو الكود" placeholder="بحث باسم الرحلة أو كودها" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="selectwrap"><Select id="f-kind" label="" value={kind} onChange={setKind} placeholder="النوع: الكل" allowClear options={[{ value: 'حج', label: 'حج' }, { value: 'عمرة', label: 'عمرة' }]} /></div>
            <div className="selectwrap"><Select id="f-tier" label="" value={tier} onChange={setTier} placeholder="المستوى: الكل" allowClear options={[{ value: 'عادية', label: 'عادية' }, { value: 'VIP', label: 'VIP' }]} /></div>
            <div className="selectwrap wide"><Select id="f-status" label="" value={status} onChange={setStatus} placeholder="الحالة: الكل" allowClear options={STATUSES.map((s) => ({ value: s, label: s }))} /></div>
            {filtered && <Button variant="ghost" size="sm" onClick={clear}>مسح الفلاتر</Button>}
          </div>
          <TripTable rows={list} go={go} emptyTitle={data.trips.length === 0 ? 'لا توجد رحلات بعد' : 'لا توجد نتائج'} emptyHint={data.trips.length === 0 ? 'ابدأ بإضافة أول رحلة.' : 'جرّب تغيير البحث أو الفلاتر.'} onNew={() => setCreate('real')} />
        </div>)}
      {create && <CreateTrip trial={create === 'trial'} onClose={() => setCreate('')} onCreate={(t) => { update((d) => ({ ...d, trips: [t, ...d.trips] })); setCreate(''); toast(t.flag === 'trial' ? 'تم إنشاء الرحلة التجريبية' : 'تم إنشاء الرحلة. أكمل إعداداتها من صفحة التفاصيل.'); go('/trips/' + t.id + '/settings'); }} count={data.trips.length + 1} />}
    </div>
  );
}

/** One dense table for all trips. The page stays put; only this box scrolls. */
function TripTable({ rows, go, emptyTitle, emptyHint, onNew }: { rows: Trip[]; go: (p: string) => void; emptyTitle: string; emptyHint: string; onNew: () => void }) {
  const { data } = useData();
  const sorted = useMemo(() => [...rows].sort((a, b) => (a.startDate || '9999').localeCompare(b.startDate || '9999')), [rows]);
  return (
    <div className="tbl-scroll">
      <table className="trips-table">
        <thead><tr><th>كود الرحلة</th><th>اسم الرحلة</th><th>النوع</th><th>المستوى</th><th>الحالة</th><th>تاريخ البدء</th><th>عدد المسافرين</th><th>الإجراءات</th></tr></thead>
        <tbody>
          {sorted.map((t) => {
            const n = tripEnrollments(data, 'trip', t.id).length;
            return (
              <tr key={t.id} onClick={() => go('/trips/' + t.id + '/settings')}>
                <td><span className="ltr code">{t.code}</span></td>
                <td><span className="name">{t.name}</span>{t.flag === 'trial' && <span className="mini-flag">تجريبية</span>}</td>
                <td>{t.kind}</td>
                <td>{t.tier}</td>
                <td><Badge>{displayStatus(t)}</Badge></td>
                <td className="date">{t.startDate ? toGregorian(t.startDate) : <span className="none">لم تُحدد</span>}</td>
                <td className="num">{n}</td>
                <td><button className="btn sm ghost row-open" onClick={(e) => { e.stopPropagation(); go('/trips/' + t.id + '/settings'); }}>فتح</button></td>
              </tr>);
          })}
        </tbody>
      </table>
      {sorted.length === 0 && <div className="empty"><b>{emptyTitle}</b>{emptyHint}{onNew && <div style={{ marginTop: 12 }}><Button size="sm" onClick={onNew}>إضافة رحلة</Button></div>}</div>}
    </div>);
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
  return (<div className="tc-body flow">
    <div className="kpi-row" aria-label="توزيع الرحلات حسب الحالة">{groups.map((g) => <div key={g.s} className={`kpi tone-${TONE[g.s] ?? 'grey'}`}><b>{g.items.length}</b><span>{g.s}</span></div>)}</div>
    {data.trips.length === 0 ? <div className="empty card"><b>لا توجد رحلات بعد</b>تظهر هنا الرحلات مجمعة حسب حالتها.</div> : groups.filter((g) => g.items.length).map((g) => (<section key={g.s} aria-label={g.s}><h2 className="sec-title">{g.s} <small>{g.items.length}</small></h2><div className="cards">{g.items.map((t) => <TripCard key={t.id} t={t} go={go} />)}</div></section>))}
  </div>);
}
