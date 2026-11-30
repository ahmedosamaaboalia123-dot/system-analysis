import { useState } from 'react';
import { PageProps } from '../../App';
import { useData } from '../../data/store';
import { Customer, DocKey } from '../../data/types';
import { phase } from '../../lib/compute';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Select';
export const crumbs = () => [{ label: 'المستندات' }];
const TYPES: { id: DocKey | 'visa'; label: string }[] = [{ id: 'passport', label: 'الجوازات' }, { id: 'visa', label: 'التأشيرات' }, { id: 'nid', label: 'البطاقات' }, { id: 'vaccine', label: 'شهادات التطعيم' }, { id: 'photo', label: 'الصور الشخصية' }, { id: 'contract', label: 'العقود' }];
const has = (c: Customer, t: DocKey | 'visa') => (t === 'visa' ? c.visaStatus === 'مقبولة' && !!c.visaNo : c.docs[t]);
export default function Documents({ go }: PageProps) {
  const { data } = useData(); const [type, setType] = useState<DocKey | 'visa'>('passport'); const [kind, setKind] = useState(''); const [ph, setPh] = useState(''); const [expired, setExpired] = useState(false);
  const label = TYPES.find((t) => t.id === type)!.label.replace(/^ال/, '');
  const rows = data.customers.map((c) => { const es = data.enrollments.filter((e) => e.customerId === c.id && e.container.type === 'trip'); const trips = es.map((e) => data.trips.find((t) => t.id === e.container.id)!).filter(Boolean); return { c, trips }; })
    .filter(({ c }) => has(c, type)).filter(({ c, trips }) => (!kind || c.types.includes(kind as never) || trips.some((t) => t.kind === kind)) && (!ph || trips.some((t) => phase(t) === ph)) && (!expired || (trips.length > 0 && trips.every((t) => phase(t) === 'منتهية'))));
  const count = (t: DocKey | 'visa') => data.customers.filter((c) => has(c, t)).length;
  return (<div><div className="page-head"><div className="grow"><h1>المستندات</h1><p>كل مستند يحمل الاسم الكامل للعميل صاحبه.</p></div></div>
    <div className="toolbar"><label className="chk"><input type="checkbox" checked={expired} onChange={(e) => setExpired(e.target.checked)} /> المستندات المنتهية (رحلات العميل كلها انتهت)</label>
      <div className="selectwrap"><Select id="dk" label="" value={kind} onChange={setKind} allowClear placeholder="النوع: الكل" options={[{ value: 'عمرة', label: 'مستندات العمرة' }, { value: 'حج', label: 'مستندات الحج' }]} /></div>
      <div className="selectwrap"><Select id="dp" label="" value={ph} onChange={setPh} allowClear placeholder="حالة الرحلة: الكل" options={['منتهية', 'نشطة', 'إعداد'].map((x) => ({ value: x, label: x }))} /></div></div>
    <div className="split"><div className="side-list card"><h3>أنواع المستندات</h3>{TYPES.map((t) => <button key={t.id} className={'side-item' + (type === t.id ? ' on' : '')} onClick={() => setType(t.id)}>{t.label} <Badge>{String(count(t.id))}</Badge></button>)}</div>
      <div className="card"><h3>{TYPES.find((t) => t.id === type)!.label}</h3>{rows.length === 0 ? <div className="empty"><b>لا توجد مستندات مطابقة</b></div> :
        <div className="tablewrap"><table className="tbl"><thead><tr><th>اسم المستند</th><th>العميل</th><th>الرحلات</th><th>حالة الرحلة</th><th /></tr></thead><tbody>{rows.map(({ c, trips }) => <tr key={c.id}><td><b>{label} {c.nameAr}</b></td><td>{c.nameAr}</td><td>{trips.map((t) => t.name).join('، ') || '—'}</td><td>{trips.map((t) => phase(t)).join('، ') || '—'}</td><td><Button size="sm" variant="soft" onClick={() => go('/customers/' + c.id)}>ملف العميل</Button></td></tr>)}</tbody></table></div>}</div></div></div>);
}
