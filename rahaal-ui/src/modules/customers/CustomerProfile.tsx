import { useState } from 'react';
import { useData, uid } from '../../data/store';
import { Customer } from '../../data/types';
import { completeness, displayStatus, tripEnrollments, today } from '../../lib/compute';
import { money } from '../../lib/format';
import { toGregorian, toHijri } from '../../lib/dates';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { TextInput, TextArea } from '../../components/ui/Field';
import { useToast } from '../../components/ui/Toast';
/** Customer page: personal data, linked trips, financial data, warnings, messages (spec sections 1 to 5). */
export function CustomerProfile({ c, go }: { c: Customer; go: (p: string) => void }) {
  const { data, update } = useData(); const toast = useToast(); const [msg, setMsg] = useState(''); const [tx, setTx] = useState(false); const [kind, setKind] = useState<'تسديد مديونية' | 'تحصيل مستحقات'>('تسديد مديونية'); const [amt, setAmt] = useState(''); const [note, setNote] = useState('');
  const enr = data.enrollments.filter((e) => e.customerId === c.id);
  const target = (e: typeof enr[number]) => e.container.type === 'trip' ? { kind: 'رحلة تشغيلية', name: data.trips.find((t) => t.id === e.container.id)?.name ?? '—', status: (() => { const t = data.trips.find((x) => x.id === e.container.id); return t ? displayStatus(t) : '—'; })(), path: '/trips/' + e.container.id + '/travelers' }
    : { kind: 'مجموعة معتمرين', name: data.groups.find((g) => g.id === e.container.id)?.name ?? '—', status: 'بدون رحلة', path: '/trips' };
  const txs = data.finTx.filter((t) => t.customerId === c.id).sort((a, b) => b.date.localeCompare(a.date));
  const paidTx = txs.filter((t) => t.kind === 'تسديد مديونية').reduce((a, t) => a + t.amount, 0);
  const collected = txs.filter((t) => t.kind === 'تحصيل مستحقات').reduce((a, t) => a + t.amount, 0);
  const totalPaid = enr.reduce((a, e) => a + e.paid, 0) + paidTx; const owed = enr.reduce((a, e) => a + e.price, 0);
  const debt = Math.max(0, owed - totalPaid);
  const refunds = data.settlements.filter((s) => enr.some((e) => e.id === s.enrollmentId) && s.diff < 0).reduce((a, s) => a - s.diff, 0);
  const dues = Math.max(0, refunds - collected);
  const comp = completeness(c);
  const soon = enr.map((e) => data.trips.find((t) => e.container.type === 'trip' && t.id === e.container.id)).filter((t): t is NonNullable<typeof t> => !!t && t.flag === 'normal' && !!t.startDate && t.startDate >= today() && Math.ceil((new Date(t.startDate).getTime() - new Date(today()).getTime()) / 864e5) <= t.warnDays);
  const msgs = data.messages.filter((m) => m.customerId === c.id).sort((a, b) => b.at.localeCompare(a.at));
  const send = () => { if (!msg.trim()) return; update((d) => ({ ...d, messages: [...d.messages, { id: uid('m'), customerId: c.id, text: msg.trim(), at: new Date().toISOString() }] })); setMsg(''); toast(`تم تحويل الرسالة إلى واتساب ${c.phone} (محاكاة في التصميم)`); };
  return (<div>
    <div className="page-head"><Button variant="ghost" onClick={() => go('/customers')}>‹ كل العملاء</Button><div className="grow"><h1>{c.nameAr} {c.types.map((t) => <Badge key={t} tone="blue">{t}</Badge>)}</h1></div></div>
    <div className="profile">
      <div className="card"><h3>1. البيانات الشخصية</h3>
        <div className="kv"><span>الاسم بالإنجليزية</span><b className="ltr">{c.nameEn || '—'}</b><span>الهاتف</span><b className="ltr">{c.phone}</b><span>هاتف إضافي</span><b className="ltr">{c.phone2 || '—'}</b><span>رقم الهوية</span><b className="ltr">{c.nationalId || '—'}</b>
          <span>رقم الجواز</span><b className="ltr">{c.passportNo || '—'}</b><span>انتهاء الجواز</span><b>{c.passportExpiry || '—'}</b><span>تاريخ الميلاد</span><b>{c.dob ? `${toGregorian(c.dob)} · ${toHijri(c.dob)}` : '—'}</b>
          <span>النوع</span><b>{c.gender || '—'}</b><span>الجنسية</span><b>{c.nationality || '—'}</b><span>التأشيرة</span><b>{c.visaStatus ? <Badge>{c.visaStatus}</Badge> : '—'} <span className="ltr">{c.visaNo}</span></b><span>العنوان</span><b>{c.address || '—'}</b>
          {c.types.includes('عمرة') && <><span>معلومات إضافية للعمرة</span><b>{c.umrahExtra || '—'}</b></>}{c.types.includes('حج') && <><span>معلومات إضافية للحج</span><b>{c.hajjExtra || '—'}</b></>}</div>
        <p style={{ marginBottom: 4 }}>اكتمال البيانات {comp.pct}%</p><div className="prog"><i style={{ width: comp.pct + '%' }} /></div></div>
      <div className="stack">
        <div className="card"><h3>2. الرحلات المرتبطة</h3>{enr.length === 0 ? <div className="empty"><b>غير مرتبط بأي رحلة</b></div> :
          <div className="table-wrap"><table><thead><tr><th>الرحلة / المجموعة</th><th>النوع</th><th>الحالة</th><th /></tr></thead><tbody>{enr.map((e) => { const t = target(e); return <tr key={e.id}><td><b>{t.name}</b></td><td>{t.kind}</td><td><Badge>{t.status}</Badge></td><td><Button size="sm" variant="soft" onClick={() => go(t.path)}>الذهاب إلى الرحلة</Button></td></tr>; })}</tbody></table></div>}</div>
        <div className="card"><div className="page-head" style={{ marginBottom: 8 }}><div className="grow"><h3 style={{ margin: 0 }}>3. البيانات المالية</h3></div><Button size="sm" variant="soft" onClick={() => setTx(true)}>تسجيل حركة</Button></div>
          <div className="stats"><div className="stat"><b>{money(debt)}</b><span>المديونية</span></div><div className="stat"><b>{money(dues)}</b><span>المستحقات</span></div><div className="stat"><b>{money(totalPaid)}</b><span>إجمالي ما تم سداده</span></div></div>
          <h4>سجل الحركات المالية</h4>{txs.length === 0 ? <p style={{ color: 'var(--muted)' }}>لا توجد حركات.</p> : <div className="table-wrap"><table><thead><tr><th>التاريخ</th><th>النوع</th><th>المبلغ</th><th>ملاحظة</th></tr></thead><tbody>{txs.map((t) => <tr key={t.id}><td>{t.date}</td><td><Badge tone={t.kind === 'تسديد مديونية' ? 'green' : 'blue'}>{t.kind}</Badge></td><td>{money(t.amount)}</td><td>{t.note || '—'}</td></tr>)}</tbody></table></div>}</div>
        <div className="card"><h3>4. التحذيرات</h3>
          {comp.pct < 100 ? <Alert kind="warning" title="بيانات ناقصة">نسبة اكتمال البيانات {comp.pct}%. الناقص: {comp.missing.join('، ')}.</Alert> : <Alert kind="success">بيانات العميل مكتملة.</Alert>}
          {debt > 0 && soon.length > 0 ? <Alert kind="warning" title="مديونية قبل موعد الرحلة">على العميل مديونية {money(debt)} وموعد رحلة «{soon.map((t) => t.name).join('، ')}» قريب ولم تُسدد بعد.</Alert> : <Alert kind="info">لا توجد مديونية مرتبطة برحلة قريبة.</Alert>}</div>
        <div className="card"><h3>5. الرسائل</h3><div className="row2"><TextArea id="msg" label="اكتب رسالة" value={msg} onChange={setMsg} /></div><Button disabled={!msg.trim()} onClick={send}>إرسال</Button>
          <h4>سجل الرسائل</h4>{msgs.length === 0 ? <p style={{ color: 'var(--muted)' }}>لم تُرسل رسائل بعد.</p> : <ul style={{ paddingInlineStart: 18 }}>{msgs.map((m) => <li key={m.id}><small className="ltr">{m.at.slice(0, 16).replace('T', ' ')}</small> {m.text}</li>)}</ul>}</div>
      </div></div>
    {tx && <Modal title="تسجيل حركة مالية" confirmLabel="حفظ" confirmDisabled={!(Number(amt) > 0)} onConfirm={() => { update((d) => ({ ...d, finTx: [...d.finTx, { id: uid('x'), customerId: c.id, kind, amount: Number(amt), date: today(), note }] })); setTx(false); setAmt(''); setNote(''); toast('تم تسجيل الحركة'); }} onClose={() => setTx(false)}><div className="form-grid">
      <Select id="tk" label="نوع الحركة" value={kind} onChange={(v) => setKind(v as typeof kind)} options={[{ value: 'تسديد مديونية', label: 'تسديد مديونية' }, { value: 'تحصيل مستحقات', label: 'تحصيل مستحقات' }]} /><TextInput id="ta" label="المبلغ" type="number" min={0} value={amt} onChange={setAmt} /><TextInput id="tn" label="ملاحظة" value={note} onChange={setNote} className="full" /></div></Modal>}
  </div>);
}
