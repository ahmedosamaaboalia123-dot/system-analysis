import { ReactNode } from 'react';
type Props = { id: string; label: string; required?: boolean; error?: string; hint?: ReactNode; className?: string; children: ReactNode };
/** Label above, error indicator inside the control (via .err-ico), message below. Message stays in the DOM for screen readers. */
export function Field({ id, label, required, error, hint, className = '', children }: Props) {
  return (
    <div className={`field ${error ? 'invalid' : ''} ${className}`}>
      <label htmlFor={id}>{label}{required && <span className="req"> *</span>}</label>
      <div className="inwrap">{children}<span className="err-ico" aria-hidden>!</span></div>
      {hint && <div className="hint">{hint}</div>}
      <div className="error" id={`${id}-err`} role="alert">{error}</div>
    </div>
  );
}
export function TextInput({ id, label, value, onChange, error, required, type = 'text', placeholder, hint, ltr, readOnly, className, min }: { id: string; label: string; value: string | number; onChange?: (v: string) => void; error?: string; required?: boolean; type?: string; placeholder?: string; hint?: ReactNode; ltr?: boolean; readOnly?: boolean; className?: string; min?: number }) {
  return (<Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
    <input id={id} className="control" type={type} value={value} min={min} readOnly={readOnly} placeholder={placeholder} dir={ltr ? 'ltr' : undefined} style={ltr ? { textAlign: 'right' } : undefined} aria-invalid={!!error} aria-describedby={`${id}-err`} onChange={(e) => onChange?.(e.target.value)} /></Field>);
}
export function TextArea({ id, label, value, onChange, error, required, rows = 3, className }: { id: string; label: string; value: string; onChange: (v: string) => void; error?: string; required?: boolean; rows?: number; className?: string }) {
  return (<Field id={id} label={label} required={required} error={error} className={className}><textarea id={id} className="control" rows={rows} value={value} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} /></Field>);
}
