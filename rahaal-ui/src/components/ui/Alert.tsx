import { ReactNode } from 'react';
export function Alert({ kind = 'info', title, children }: { kind?: 'success' | 'info' | 'warning' | 'error'; title?: string; children?: ReactNode }) {
  return <div className={`alert ${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{title && <b>{title}</b>}{children}</div>;
}
