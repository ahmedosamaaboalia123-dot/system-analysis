import { ReactNode } from 'react';
/** Reference V3.2 alert: bold title line + description, status stripe on the right (RTL start). */
export function Alert({ kind = 'info', title, children }: { kind?: 'success' | 'info' | 'warning' | 'error'; title?: string; children?: ReactNode }) {
  return <div className={`alert ${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{title && <strong>{title}</strong>}<div className="alert-body">{children}</div></div>;
}
