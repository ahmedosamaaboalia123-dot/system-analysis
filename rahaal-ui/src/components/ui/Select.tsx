import { useEffect, useId, useRef, useState } from 'react';
import { Field } from './Field';
export interface Opt { value: string; label: string; sub?: string }
/** Custom dropdown (no native browser list). Arrow keys, Enter/Space, Escape, click outside. Optional search for long lists. */
export function Select({ id, label, value, options, onChange, placeholder = 'اختر', required, error, searchable, hint, className, allowClear }: { id: string; label: string; value: string; options: Opt[]; onChange: (v: string) => void; placeholder?: string; required?: boolean; error?: string; searchable?: boolean; hint?: string; className?: string; allowClear?: boolean }) {
  const [open, setOpen] = useState(false); const [q, setQ] = useState(''); const [idx, setIdx] = useState(0);
  const ref = useRef<HTMLDivElement>(null); const lid = useId();
  const shown = options.filter((o) => !q || (o.label + (o.sub ?? '')).includes(q));
  const cur = options.find((o) => o.value === value);
  useEffect(() => { const f = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, []);
  const pick = (v: string) => { onChange(v); setOpen(false); setQ(''); };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setOpen(true); setIdx(Math.max(0, shown.findIndex((o) => o.value === value))); return; }
    if (!open) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(shown.length - 1, i + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
    if (e.key === 'Enter' && shown[idx]) { e.preventDefault(); pick(shown[idx].value); }
  };
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      <div className="relpos" ref={ref} onKeyDown={key}>
        <button id={id} type="button" className="selectbtn" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={lid} aria-invalid={!!error} onClick={() => { setOpen(!open); setIdx(0); }}>
          <span className={cur ? '' : 'ph'}>{cur ? cur.label : placeholder}</span><span aria-hidden>⌄</span></button>
        {open && (<div className="dd" role="listbox" id={lid}>
          {searchable && <input autoFocus className="control" style={{ marginBottom: 6, height: 36 }} placeholder="بحث..." value={q} onChange={(e) => { setQ(e.target.value); setIdx(0); }} />}
          {allowClear && <div role="option" aria-selected={!value} onClick={() => pick('')} className="none">بدون اختيار</div>}
          {shown.map((o, i) => <div key={o.value} role="option" aria-selected={o.value === value} data-active={i === idx} onMouseEnter={() => setIdx(i)} onClick={() => pick(o.value)}><span>{o.label}</span>{o.sub && <small style={{ color: 'var(--muted)' }}>{o.sub}</small>}</div>)}
          {!shown.length && <div className="none">لا توجد نتائج</div>}
        </div>)}
      </div>
    </Field>
  );
}
