import { useEffect, useRef, useState } from 'react';
import { Field } from './Field';
import { toHijri } from '../../lib/dates';
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const DOW = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const fmt = (v: string) => (v ? v.split('-').reverse().join('/') : '');
/** Custom RTL calendar (not the browser one). Shows the Hijri date under the field. Keyboard: type dd/mm/yyyy is not supported; use the popup (Enter/Space opens, Escape closes). */
export function DatePicker({ id, label, value, onChange, required, error, min, max }: { id: string; label: string; value: string; onChange: (v: string) => void; required?: boolean; error?: string; min?: string; max?: string }) {
  const [open, setOpen] = useState(false); const ref = useRef<HTMLDivElement>(null);
  const base = value ? new Date(value + 'T12:00:00') : new Date(); const [cur, setCur] = useState({ y: base.getFullYear(), m: base.getMonth() });
  useEffect(() => { const f = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, []);
  const first = new Date(cur.y, cur.m, 1).getDay(); const days = new Date(cur.y, cur.m + 1, 0).getDate();
  const t = new Date(); const todayIso = iso(t.getFullYear(), t.getMonth(), t.getDate());
  const move = (n: number) => setCur((c) => { const d = new Date(c.y, c.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  return (
    <Field id={id} label={label} required={required} error={error} hint={value ? <span className="hijri">{toHijri(value)} هـ</span> : 'ميلادي، ويظهر الهجري تلقائياً'}>
      <div className="relpos" ref={ref} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
        <button type="button" id={id} className="selectbtn" aria-haspopup="dialog" aria-expanded={open} aria-invalid={!!error} onClick={() => setOpen(!open)}>
          <span className={value ? 'ltr' : 'ph'}>{value ? fmt(value) : 'اختر التاريخ'}</span><span aria-hidden>▦</span></button>
        {open && (<div className="cal" role="dialog" aria-label="اختيار تاريخ">
          <div className="cal-head"><button type="button" className="icon-btn" style={{ width: 32, height: 32 }} aria-label="الشهر التالي" onClick={() => move(1)}>›</button><span>{MONTHS[cur.m]} {cur.y}</span><button type="button" className="icon-btn" style={{ width: 32, height: 32 }} aria-label="الشهر السابق" onClick={() => move(-1)}>‹</button></div>
          <div className="cal-grid">{DOW.map((d) => <span className="dow" key={d}>{d}</span>)}
            {Array.from({ length: first }).map((_, i) => <span key={'e' + i} />)}
            {Array.from({ length: days }).map((_, i) => { const v = iso(cur.y, cur.m, i + 1); const dis = (!!min && v < min) || (!!max && v > max);
              return <button type="button" key={v} className={`cal-day ${v === todayIso ? 'today' : ''}`} aria-selected={v === value} disabled={dis} onClick={() => { onChange(v); setOpen(false); }}>{i + 1}</button>; })}</div>
          <div className="cal-foot"><button type="button" className="link" onClick={() => { onChange(todayIso); setOpen(false); }}>اليوم</button><button type="button" className="link" onClick={() => { onChange(''); setOpen(false); }}>مسح</button></div>
        </div>)}
      </div>
    </Field>
  );
}
