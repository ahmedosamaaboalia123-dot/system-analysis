import { useState } from 'react';
import { Icon } from '../icons/Icon';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Alert } from '../components/ui/Alert';
import { TextInput } from '../components/ui/Field';
import { Select } from '../components/ui/Select';
import { DatePicker } from '../components/ui/DatePicker';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { BRAND } from '../lib/brand';
import { MODULES } from '../shell/modules';
import { useData } from '../data/store';
const TOKENS = [['--primary', 'الأساسي'], ['--accent', 'اللون المساعد'], ['--app-shell', 'خلفية الإطار'], ['--soft-green', 'أخضر فاتح'], ['--green', 'نجاح'], ['--blue', 'معلومة'], ['--amber', 'تحذير'], ['--red', 'خطر']];
const ICONS = ['calendar', 'search', 'plus', 'bell', 'user', 'menu', 'download', 'upload', 'edit', 'trash', 'sort', 'warn', 'link', 'check', 'x', 'settings', 'chart', 'wallet', 'bus'] as const;
export function DesignSystem() {
  const toast = useToast(); const { loadTestData, reset } = useData(); const [s, setS] = useState(''); const [d, setD] = useState(''); const [m, setM] = useState(false);
  return (<div><div className="page-head"><div className="grow"><h1>نظام التصميم · {BRAND.name}</h1><p>مرجع حي: كل الألوان من متغيرات في ملف واحد، والأيقونات SVG، والمكونات مستخدمة فعلياً في الموديولات.</p></div></div>
    <section className="card"><h3>أيقونات الموديولات</h3><p style={{ color: 'var(--muted)', marginTop: 0 }}>اسم كل موديول وبجانبه أيقونته. تُعرَّف في ملف واحد (src/icons/Icon.tsx) وتُربط بالموديول في src/shell/modules.ts.</p><div className="icon-sheet">{MODULES.map((m) => <div key={m.id} className="icon-row"><span className="icon-tile"><Icon name={m.icon} size={26} /></span><b>{m.label}</b><small className="ltr">{m.icon}</small></div>)}</div></section>
    <section className="card"><h3>بيانات الاختبار</h3><p style={{ color: 'var(--muted)', marginTop: 0 }}>النظام يبدأ فارغاً بدون أي بيانات. بيانات الاختبار في المجلد src/test-data فقط، وتُحمَّل من هنا لتجربة الشاشات.</p><Button variant="soft" onClick={() => { loadTestData(); toast('تم تحميل بيانات الاختبار'); }}>تحميل بيانات الاختبار</Button> <Button variant="ghost" onClick={() => { reset(); toast('تم مسح البيانات'); }}>مسح كل البيانات</Button></section>
    <section className="card"><h3>الألوان (متغيرات CSS)</h3><div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{TOKENS.map((t) => <div key={t[0]} style={{ textAlign: 'center' }}><div className="sw" style={{ background: `var(${t[0]})`, width: 64, height: 48, borderRadius: 10, border: '1px solid var(--line)' }} /><small>{t[t.length - 1]}<br /><span className="ltr">{t[0]}</span></small></div>)}</div></section>
    <section className="card"><h3>أيقونات الواجهة العامة</h3><div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>{ICONS.map((i) => <div key={i} style={{ textAlign: 'center', width: 70 }}><Icon name={i} size={22} /><br /><small className="ltr">{i}</small></div>)}</div></section>
    <section className="card"><h3>الأزرار والشارات</h3><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Button>أساسي</Button><Button variant="soft">ثانوي</Button><Button variant="ghost">شفاف</Button><Button variant="danger">خطر</Button><Button disabled>معطّل</Button><Badge tone="green">نشطة</Badge><Badge tone="amber">قيد المراجعة</Badge><Badge tone="red">ملغية</Badge><Badge tone="blue">معلومة</Badge><Badge tone="violet">تجريبية</Badge></div></section>
    <section className="card"><h3>التنبيهات</h3><Alert kind="success" title="تم الحفظ بنجاح">تم تحديث بيانات الرحلة.</Alert><Alert kind="info" title="معلومة">يمكنك تحديث البيانات قبل اعتماد الطلب.</Alert><Alert kind="warning" title="تنبيه">توجد بيانات تحتاج مراجعة.</Alert><Alert kind="error" title="خطأ">تعذّر تنفيذ العملية. حاول مرة أخرى.</Alert></section>
    <section className="card"><h3>الحقول</h3><div className="form-grid"><TextInput id="ds1" label="حقل نصي" required value="" onChange={() => {}} hint="نص مساعد" /><TextInput id="ds2" label="حقل به خطأ" value="" onChange={() => {}} error="رسالة الخطأ" /><Select id="ds3" label="قائمة مخصصة" value={s} onChange={setS} searchable options={[{ value: 'a', label: 'خيار أ' }, { value: 'b', label: 'خيار ب' }]} /><DatePicker id="ds4" label="تقويم (ميلادي مع هجري)" value={d} onChange={setD} /></div></section>
    <section className="card"><h3>نوافذ وإشعارات</h3><Button onClick={() => setM(true)}>فتح نافذة</Button> <Button variant="soft" onClick={() => toast('إشعار نجاح')}>إشعار</Button>{m && <Modal title="نافذة" onClose={() => setM(false)} onConfirm={() => setM(false)}>محتوى النافذة. Escape يغلقها والتركيز محبوس داخلها.</Modal>}</section>
    <section className="card"><h3>إصلاحات الملف القديم</h3><ul><li>ألوان الشعار والسهم والتمرير صارت متباينة على الشريط الفاتح.</li><li>كتلة :root واحدة بدل 8، ولا ألوان ثابتة في المكونات.</li><li>أيقونات SVG حقيقية بدل رموز نصية.</li><li>القائمة من سجل موديولات واحد بدل 3 أماكن.</li><li>التحقق من كل الحقول المطلوبة، والتواريخ ميلادي وهجري.</li></ul></section></div>);
}
