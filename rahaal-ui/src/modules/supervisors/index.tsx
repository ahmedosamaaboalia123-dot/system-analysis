import { useState } from 'react';
import { PageProps } from '../../App';
import { useData, uid } from '../../data/store';
import { AppData, Supervisor, SupReg, Trip, TripKind } from '../../data/types';
import { phase, tripEnrollments } from '../../lib/compute';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { Tabs } from '../../components/ui/Tabs';
import { DatePicker } from '../../components/ui/DatePicker';
import { TextInput, TextArea } from '../../components/ui/Field';
import { Icon } from '../../components/ui/Icon';
import { useToast } from '../../components/ui/Toast';
export const crumbs = (seg: string[], data: AppData) => seg[1] ? [{ label: 'المشرفون', path: '/supervisors' }, { label: data.supervisors.find((s) => s.id === seg[1])?.name ?? 'غير موجود' }] : [{ label: 'المشرفون' }];
const REG: SupReg[] = ['غير مسجل', 'مسجل ومفعل', 'مسجل وغير مفعل'];
const tone = (r: SupReg) => (r === 'مسجل ومفعل' ? 'green' : r === 'مسجل وغير مفعل' ? 'amber' : '');
/** travelers of a supervisor in a trip (enrollments assigned to him) */
const pilgrims = (d: AppData, s: Supervisor, t: Trip) => tripEnrollments(d, 'trip', t.id).filter((e) => e.supervisorId === s.id);
const countKind = (d: AppData, s: Supervisor, k: TripKind) => d.trips.filter((t) => t.kind === k).reduce((a, t) => a + pilgrims(d, s, t).length, 0);
export default function Supervisors({ seg, params, go }: PageProps) {
  const { data, update } = useData(); const toast = useToast();
  const tab = params.get('tab') === 'stats' ? 'stats' : 'list';
  const [form, setForm] = useState<Supervisor | null>(null); const [isNew, setIsNew] = useState(true); const [err, setErr] = useState<Record<string, string>>({}); const [del, setDel] = useState('');
  const [kindTab, setKindTab] = useState<TripKind>('عمرة'); const [shown, setShown] = useState('');
  const open = (s: Supervisor, n: boolean) => { setIsNew(n); setErr({}); setForm({ ...s }); };
  const save = () => { if (!form) return; const e: Record<string, string> = {};
    if (!form.code.trim()) e.code = 'الكود مطلوب'; else if (data.supervisors.some((s) => s.id !== form.id && s.code === form.code.trim())) e.code = 'الكود مستخدم لمشرف آخر';
    if (!form.name.trim()) e.name = 'الاسم مطلوب'; if (form.regStatus !== 'غير مسجل' && !form.regDate) e.regDate = 'تاريخ التسجيل مطلوب لهذه الحالة';
    setErr(e); if (Object.keys(e).length) return; const v = { ...form, code: form.code.trim(), name: form.name.trim(), regDate: form.regStatus === 'غير مسجل' ? '' : form.regDate };
    update((d) => ({ ...d, supervisors: isNew ? [v, ...d.supervisors] : d.supervisors.map((s) => s.id === v.id ? v : s) })); setForm(null); toast(isNew ? 'تمت إضافة المشرف' : 'تم حفظ التعديل'); };
  const modal = form && (<Modal wide title={isNew ? 'إضافة مشرف' : 'تعديل المشرف'} confirmLabel="حفظ" onConfirm={save} onClose={() => setForm(null)}>
    <div className="form-grid"><TextInput id="sc" label="الكود (مثال: SUP-1001)" required ltr value={form.code} onChange={(v) => setForm({ ...form, code: v })} error={err.code} />
      <TextInput id="sn" label="الاسم" required value={form.name} onChange={(v) => setForm({ ...form, name: v })} error={err.name} />
      <TextInput id="se" label="هاتف مصر" ltr value={form.phoneEg} onChange={(v) => setForm({ ...form, phoneEg: v })} /><TextInput id="ss" label="هاتف السعودية" ltr value={form.phoneSa} onChange={(v) => setForm({ ...form, phoneSa: v })} />
      <Select id="sr" label="حالة التسجيل" required value={form.regStatus} onChange={(v) => setForm({ ...form, regStatus: v as SupReg })} options={REG.map((r) => ({ value: r, label: r }))} />
      {form.regStatus !== 'غير مسجل' && <DatePicker id="sd" label="تاريخ التسجيل" required value={form.regDate} onChange={(v) => setForm({ ...form, regDate: v })} error={err.regDate} />}
      <TextArea id="sno" label="ملاحظات" value={form.notes} onChange={(v) => setForm({ ...form, notes: v })} className="full" /></div></Modal>);
  const s = seg[1] ? data.supervisors.find((x) => x.id === seg[1]) : null;
  if (seg[1]) { if (!s) return <div className="empty card"><b>المشرف غير موجود</b></div>; const trips = data.trips.filter((t) => t.supervisorIds.includes(s.id) && t.kind === kindTab);
    return (<div><div className="page-head"><Button variant="ghost" onClick={() => go('/supervisors')}>‹ كل المشرفين</Button><div className="grow"><h1>{s.name}</h1><p className="ltr">{s.code}</p></div><Button variant="soft" onClick={() => open(s, false)}><Icon name="edit" /> تعديل</Button><Button variant="ghost" onClick={() => setDel(s.id)}><Icon name="trash" /> حذف</Button></div>
      <div className="split"><div className="side-list card"><h3>المعلومات الشخصية</h3><div className="kv"><span>الكود</span><b className="ltr">{s.code}</b><span>الاسم</span><b>{s.name}</b><span>هاتف مصر</span><b className="ltr">{s.phoneEg || '—'}</b><span>هاتف السعودية</span><b className="ltr">{s.phoneSa || '—'}</b><span>حالة التسجيل</span><b><Badge tone={tone(s.regStatus)}>{s.regStatus}</Badge></b><span>تاريخ التسجيل</span><b>{s.regDate || '—'}</b><span>ملاحظات</span><b>{s.notes || '—'}</b></div></div>
        <div className="card"><Tabs tabs={[{ id: 'عمرة' as TripKind, label: 'رحلات العمرة' }, { id: 'حج' as TripKind, label: 'رحلات الحج' }]} value={kindTab} onChange={(v) => { setKindTab(v); setShown(''); }} />
          {trips.length === 0 ? <div className="empty"><b>لا توجد رحلات {kindTab === 'عمرة' ? 'عمرة' : 'حج'} مرتبطة بهذا المشرف</b></div> : trips.map((t) => { const ps = pilgrims(data, s, t); return (<div key={t.id} className="card" style={{ marginTop: 10 }}><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><b className="grow">{t.name}</b><Badge>{phase(t)}</Badge><Button size="sm" variant="soft" onClick={() => setShown(shown === t.id ? '' : t.id)}>إنزال</Button><Button size="sm" variant="ghost" onClick={() => go('/trips/' + t.id + '/settings')}>الرحلة</Button></div>
            {shown === t.id && (ps.length === 0 ? <p style={{ color: 'var(--muted)' }}>لا يوجد {kindTab === 'عمرة' ? 'معتمرون' : 'حجاج'} مرتبطون بهذا المشرف في هذه الرحلة.</p> : <ol>{ps.map((e) => <li key={e.id}>{data.customers.find((c) => c.id === e.customerId)?.nameAr}</li>)}</ol>)}</div>); })}</div></div>
      {modal}{del && <Modal title="حذف المشرف" danger confirmLabel="حذف" onConfirm={() => { update((d) => ({ ...d, supervisors: d.supervisors.filter((x) => x.id !== del), trips: d.trips.map((t) => ({ ...t, supervisorIds: t.supervisorIds.filter((i) => i !== del) })), enrollments: d.enrollments.map((e) => e.supervisorId === del ? { ...e, supervisorId: '' } : e) })); setDel(''); go('/supervisors'); toast('تم حذف المشرف'); }} onClose={() => setDel('')}><p>حذف المشرف سيفك ارتباطه بالرحلات والمسافرين.</p></Modal>}</div>); }
  const rank = (k: TripKind) => data.supervisors.map((x) => ({ s: x, n: countKind(data, x, k) })).sort((a, b) => b.n - a.n);
  const blank: Supervisor = { id: uid('s'), code: '', name: '', phoneEg: '', phoneSa: '', regStatus: 'غير مسجل', regDate: '', notes: '' };
  return (<div><div className="page-head"><div className="grow"><h1>المشرفون</h1></div>{tab === 'list' && <Button onClick={() => open(blank, true)}><Icon name="plus" /> إضافة مشرف</Button>}</div>
    <Tabs tabs={[{ id: 'list', label: 'المشرفين' }, { id: 'stats', label: 'الإحصائيات' }]} value={tab} onChange={(v) => go('/supervisors' + (v === 'stats' ? '?tab=stats' : ''))} />
    {tab === 'list' ? (data.supervisors.length === 0 ? <div className="empty card"><b>لا يوجد مشرفون</b>أضف أول مشرف.</div> :
      <div className="card tablewrap"><table className="tbl"><thead><tr><th>الكود</th><th>الاسم</th><th>هاتف مصر</th><th>هاتف السعودية</th><th>حالة التسجيل</th><th>تاريخ التسجيل</th><th>ملاحظات</th><th /></tr></thead><tbody>{data.supervisors.map((x) => <tr key={x.id}><td className="ltr">{x.code}</td><td>{x.name}</td><td className="ltr">{x.phoneEg || '—'}</td><td className="ltr">{x.phoneSa || '—'}</td><td><Badge tone={tone(x.regStatus)}>{x.regStatus}</Badge></td><td>{x.regDate || '—'}</td><td>{x.notes || '—'}</td><td><Button size="sm" variant="soft" onClick={() => go('/supervisors/' + x.id)}>الصفحة الشخصية</Button></td></tr>)}</tbody></table></div>) :
      <div className="row2">{([['حج', 'أكثر المشرفين تسجيلاً للحجاج'], ['عمرة', 'أكثر المشرفين من حيث عدد المعتمرين']] as const).map(([k, title]) => <div key={k} className="card"><h3>{title}</h3>{rank(k).every((r) => r.n === 0) ? <p style={{ color: 'var(--muted)' }}>لا توجد بيانات بعد.</p> : <ol>{rank(k).map((r) => <li key={r.s.id}>{r.s.name} <b>({r.n})</b></li>)}</ol>}</div>)}</div>}
    {modal}</div>);
}
