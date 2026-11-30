import { useState } from 'react';
import { useData, uid } from '../../data/store';
import { FlightGroup } from '../../data/types';
import { groupBooked, groupEnd, groupPhase, groupSeats, groupStart } from '../../lib/compute';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { DatePicker } from '../../components/ui/DatePicker';
import { TextInput } from '../../components/ui/Field';
import { Icon } from '../../components/ui/Icon';
import { useToast } from '../../components/ui/Toast';
export function FlightsHome({ go }: { go: (p: string) => void }) {
  const { data, update } = useData(); const toast = useToast();
  const [create, setCreate] = useState(false); const [name, setName] = useState(''); const [code, setCode] = useState(''); const [err, setErr] = useState<{ n?: string; c?: string }>({});
  const [st, setSt] = useState(''); const [cap, setCap] = useState(''); const [from, setFrom] = useState(''); const [to, setTo] = useState('');
  const gs = data.flights; const legs = gs.reduce((a, g) => a + g.legs.length, 0); const total = gs.reduce((a, g) => a + groupSeats(g), 0); const booked = gs.reduce((a, g) => a + groupBooked(data, g), 0); const sold = gs.reduce((a, g) => a + g.sold, 0);
  const list = gs.filter((g) => (!st || groupPhase(g) === st) && (!cap || (cap === 'متاح' ? groupSeats(g) - groupBooked(data, g) > 0 : groupSeats(g) - groupBooked(data, g) <= 0)) && (!from || (groupStart(g) && groupStart(g) >= from)) && (!to || (groupEnd(g) && groupEnd(g) <= to)));
  const save = () => { const e: { n?: string; c?: string } = {}; if (!name.trim()) e.n = 'اسم المجموعة مطلوب'; if (!code.trim()) e.c = 'كود المجموعة مطلوب'; else if (gs.some((g) => g.code === code.trim())) e.c = 'الكود مستخدم لمجموعة أخرى'; setErr(e); if (e.n || e.c) return;
    const g: FlightGroup = { id: uid('f'), name: name.trim(), code: code.trim(), legs: [], sold: 0 }; update((d) => ({ ...d, flights: [g, ...d.flights] })); setCreate(false); setName(''); setCode(''); toast('تم إنشاء المجموعة. أضف رحلاتها من إعدادات المجموعة.'); go('/flights/' + g.id); };
  const stats = [['إجمالي المجموعات', gs.length], ['إجمالي عدد الرحلات', legs], ['إجمالي السعات', total], ['إجمالي السعات المحجوزة في الرحلات', booked], ['إجمالي السعات المتاحة', total - booked], ['إجمالي السعات المباعة', sold]] as const;
  return (<div>
    <div className="page-head"><div className="grow"><h1>الطيران</h1><p>مجموعات الرحلات الجوية. كل رحلة ذهاب وإياب معًا.</p></div><Button onClick={() => { setErr({}); setCreate(true); }}><Icon name="plus" /> إنشاء مجموعة</Button></div>
    <div className="stats">{stats.map(([l, v]) => <div key={l} className="stat"><b>{v}</b><span>{l}</span></div>)}</div>
    <div className="toolbar"><div className="selectwrap"><Select id="fs" label="" value={st} onChange={setSt} allowClear placeholder="الحالة: الكل" options={['الإعداد', 'شغالة الآن', 'منتهية'].map((x) => ({ value: x, label: x }))} /></div>
      <div className="selectwrap"><Select id="fc" label="" value={cap} onChange={setCap} allowClear placeholder="السعة: الكل" options={[{ value: 'متاح', label: 'فيها مقاعد متاحة' }, { value: 'مكتمل', label: 'مكتملة' }]} /></div>
      <div className="selectwrap"><DatePicker id="ff" label="" value={from} onChange={setFrom} /></div><div className="selectwrap"><DatePicker id="ft" label="" value={to} onChange={setTo} /></div>
      {(st || cap || from || to) && <Button variant="ghost" onClick={() => { setSt(''); setCap(''); setFrom(''); setTo(''); }}>مسح الفلاتر</Button>}</div>
    {gs.length === 0 ? <div className="empty card"><b>لا توجد مجموعات طيران</b>ابدأ بإنشاء أول مجموعة.</div> : list.length === 0 ? <div className="empty card"><b>لا نتائج</b>غيّر الفلاتر.</div> :
      <div className="cards">{list.map((g) => { const b = groupBooked(data, g); const tot = groupSeats(g); return (<div key={g.id} className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><b style={{ fontSize: 16 }}>{g.name}</b><Badge tone={groupPhase(g) === 'شغالة الآن' ? 'green' : groupPhase(g) === 'منتهية' ? '' : 'amber'}>{groupPhase(g)}</Badge></div>
        <span className="ltr" style={{ color: 'var(--muted)' }}>{g.code}</span>
        <div className="kv"><span>عدد الرحلات</span><b>{g.legs.length}</b><span>السعة الإجمالية</span><b>{tot}</b>
          {g.legs.map((l, i) => [<span key={'a'+l.id}>الرحلة {i + 1}</span>,<b key={'b'+l.id}>{l.seats} مقعد</b>])}
          <span>إجمالي المحجوز</span><b>{b}</b><span>إجمالي المتبقي</span><b>{tot - b}</b><span>بداية المجموعة</span><b>{groupStart(g) || '—'}</b><span>نهاية المجموعة</span><b>{groupEnd(g) || '—'}</b></div>
        <Button variant="soft" onClick={() => go('/flights/' + g.id)}>تفاصيل المجموعة</Button></div>); })}</div>}
    {create && <Modal title="إنشاء مجموعة طيران" confirmLabel="إنشاء" onConfirm={save} onClose={() => setCreate(false)}><div className="form-grid"><TextInput id="gn" label="الاسم" required value={name} onChange={(v) => { setName(v); setErr({}); }} error={err.n} /><TextInput id="gc" label="كود المجموعة" required ltr value={code} onChange={(v) => { setCode(v); setErr({}); }} error={err.c} /></div></Modal>}
  </div>);
}
