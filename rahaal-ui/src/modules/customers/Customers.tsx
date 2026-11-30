import { useState } from 'react';
import { useData } from '../../data/store';
import { Customer, CustomerType } from '../../data/types';
import { completeness } from '../../lib/compute';
import { DataTable, Column } from '../../components/ui/DataTable';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { DatePicker } from '../../components/ui/DatePicker';
import { TextInput, TextArea } from '../../components/ui/Field';
import { Alert } from '../../components/ui/Alert';
import { useToast } from '../../components/ui/Toast';
import { emptyCustomer } from '../trips/Travelers';
import { toHijri, toGregorian } from '../../lib/dates';
/** Invented module (assumptions A-CU-1..5 in user stories): central customer file, one record per person across trips. */
export function Customers({ go }: { go: (p: string) => void }) {
  const { data, update } = useData(); const toast = useToast(); const [q, setQ] = useState(''); const [vis, setVis] = useState(''); const [form, setForm] = useState<Customer | null>(null); const [isNew, setIsNew] = useState(false); const [view, setView] = useState<Customer | null>(null); const [err, setErr] = useState<Record<string, string>>({});
  const rows = data.customers.filter((c) => (!q || (c.nameAr + c.nameEn + c.phone + c.passportNo + c.nationalId).toLowerCase().includes(q.toLowerCase())) && (!vis || c.visaStatus === vis));
  const where = (c: Customer) => data.enrollments.filter((e) => e.customerId === c.id).map((e) => e.container.type === 'trip' ? data.trips.find((t) => t.id === e.container.id)?.name : data.groups.find((g) => g.id === e.container.id)?.name).filter(Boolean) as string[];
  const cols: Column<Customer>[] = [
    { key: 'n', header: 'الاسم', sortable: true, render: (c) => <b>{c.nameAr}</b>, sortValue: (c) => c.nameAr, csv: (c) => c.nameAr },
    { key: 'p', header: 'الهاتف', render: (c) => <span className="ltr">{c.phone}</span>, csv: (c) => c.phone },
    { key: 'ty', header: 'النوع', render: (c) => <span>{c.types.map((t) => <Badge key={t} tone="blue">{t}</Badge>)}</span>, csv: (c) => c.types.join('، ') },
    { key: 'v', header: 'التأشيرة', render: (c) => c.visaStatus ? <Badge>{c.visaStatus}</Badge> : '—', csv: (c) => c.visaStatus },
    { key: 'pe', header: 'انتهاء الجواز', render: (c) => <span className="ltr">{c.passportExpiry || '—'}</span>, csv: (c) => c.passportExpiry, hidden: true },
    { key: 'cp', header: 'الاكتمال', sortable: true, render: (c) => { const p = completeness(c).pct; return <Badge tone={p === 100 ? 'green' : 'amber'}>{`${p}%`}</Badge>; }, sortValue: (c) => completeness(c).pct, csv: (c) => String(completeness(c).pct) },
    { key: 't', header: 'الرحلات', render: (c) => where(c).length, csv: (c) => where(c).join(' | ') },
    { key: 'a', header: '', render: (c) => <span className="row-actions"><Button size="sm" variant="soft" onClick={() => go('/customers/' + c.id)}>الملف</Button><Button size="sm" variant="ghost" onClick={() => { setIsNew(false); setForm({ ...c }); }}>تعديل</Button></span> },
  ];
  const save = () => { if (!form) return; const e: Record<string, string> = {}; if (!form.nameAr.trim()) e.nameAr = 'الاسم مطلوب'; if (!/^[0-9+\s-]{8,}$/.test(form.phone)) e.phone = 'هاتف غير صالح';
    if (data.customers.some((x) => x.id !== form.id && x.phone === form.phone.trim())) e.phone = 'الرقم مسجل لعميل آخر'; if (form.passportExpiry && form.passportExpiry < new Date().toISOString().slice(0, 10)) e.pe = 'الجواز منتهي';
    setErr(e); if (e.nameAr || e.phone) return; update((d) => ({ ...d, customers: isNew ? [...d.customers, form] : d.customers.map((x) => x.id === form.id ? form : x) })); toast(isNew ? 'تمت إضافة العميل' : 'تم حفظ التعديل'); setForm(null); };
  const f = (k: keyof Customer) => (v: string) => setForm((x) => x && { ...x, [k]: v });
  return (<div><div className="page-head"><div className="grow"><h1>العملاء</h1><p>ملف موحد لكل عميل: عمرة، حج، عميل موقع، أو عميل تذكرة طيران.</p></div><Button onClick={() => { setIsNew(true); setForm(emptyCustomer()); setErr({}); }}>عميل جديد</Button></div>
    <div className="toolbar"><input className="control search" aria-label="بحث" placeholder="اسم، هاتف، جواز أو هوية" value={q} onChange={(e) => setQ(e.target.value)} /><div className="selectwrap"><Select id="cv" label="" value={vis} onChange={setVis} allowClear placeholder="التأشيرة: الكل" options={['معلقة', 'مقبولة', 'مرفوضة'].map((x) => ({ value: x, label: x }))} /></div></div>
    <DataTable rows={rows} columns={cols} rowKey={(c) => c.id} exportName="customers" emptyTitle="لا يوجد عملاء" />
    {form && <Modal title={isNew ? 'عميل جديد' : 'تعديل العميل'} confirmLabel="حفظ" onConfirm={save} onClose={() => setForm(null)} wide><div className="form-grid">
      <TextInput id="c1" label="الاسم بالعربية" required value={form.nameAr} onChange={f('nameAr')} error={err.nameAr} /><TextInput id="c2" label="الاسم بالإنجليزية (كما في الجواز)" ltr value={form.nameEn} onChange={f('nameEn')} />
      <TextInput id="c3" label="الهاتف" required ltr value={form.phone} onChange={f('phone')} error={err.phone} /><TextInput id="c4" label="هاتف إضافي" ltr value={form.phone2} onChange={f('phone2')} />
      <TextInput id="c5" label="رقم الهوية" ltr value={form.nationalId} onChange={f('nationalId')} /><TextInput id="c6" label="رقم الجواز" ltr value={form.passportNo} onChange={f('passportNo')} />
      <DatePicker id="c7" label="انتهاء الجواز" value={form.passportExpiry} onChange={f('passportExpiry')} error={err.pe} /><DatePicker id="c8" label="تاريخ الميلاد" value={form.dob} onChange={f('dob')} />
      <Select id="c9" label="النوع" value={form.gender} onChange={f('gender')} options={[{ value: 'ذكر', label: 'ذكر' }, { value: 'أنثى', label: 'أنثى' }]} /><TextInput id="c10" label="الجنسية" value={form.nationality} onChange={f('nationality')} />
      <Select id="c11" label="حالة التأشيرة" value={form.visaStatus} onChange={f('visaStatus')} allowClear options={['معلقة', 'مقبولة', 'مرفوضة'].map((x) => ({ value: x, label: x }))} /><TextInput id="c12" label="رقم التأشيرة" ltr value={form.visaNo} onChange={f('visaNo')} />
      <div className="field full"><label>نوع العميل (واحد أو أكثر)</label><div className="chips">{(['عمرة', 'حج', 'عميل موقع', 'عميل تذكرة طيران'] as CustomerType[]).map((t) => <button type="button" key={t} className={`chip ${form.types.includes(t) ? 'on' : ''}`} aria-pressed={form.types.includes(t)} onClick={() => setForm((x) => x && { ...x, types: x.types.includes(t) ? x.types.filter((y) => y !== t) : [...x.types, t] })}>{t}</button>)}</div></div>
      {form.types.includes('عمرة') && <TextArea id="c14" label="معلومات إضافية للعمرة" value={form.umrahExtra} onChange={f('umrahExtra')} className="full" />}
      {form.types.includes('حج') && <TextArea id="c15" label="معلومات إضافية للحج" value={form.hajjExtra} onChange={f('hajjExtra')} className="full" />}
      <TextArea id="c13" label="ملاحظات" value={form.notes} onChange={f('notes')} className="full" /></div></Modal>}
    {view && <Modal title={view.nameAr} hideConfirm onClose={() => setView(null)}><div className="kv"><span>الهاتف</span><b className="ltr">{view.phone}</b><span>الجواز</span><b className="ltr">{view.passportNo || '—'}</b><span>ميلادي / هجري</span><b>{view.dob ? `${toGregorian(view.dob)} · ${toHijri(view.dob)}` : '—'}</b></div>
      <h4>الرحلات والمجموعات</h4>{where(view).length ? <ul>{where(view).map((w, i) => <li key={i}>{w}</li>)}</ul> : <Alert kind="info">لم يُسجل في أي رحلة بعد.</Alert>}
      <p style={{ color: 'var(--muted)' }}>الناقص: {completeness(view).missing.join('، ') || 'لا شيء'}</p></Modal>}
  </div>);
}
