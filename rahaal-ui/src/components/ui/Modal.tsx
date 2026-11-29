import { ReactNode, useEffect, useRef } from 'react';
import { Button } from './Button';
/** Focus trap, Escape to close, restores focus to the opener. */
export function Modal({ title, children, confirmLabel = 'تأكيد', onConfirm, onClose, danger, wide, hideConfirm, confirmDisabled }: { title: string; children: ReactNode; confirmLabel?: string; onConfirm?: () => void; onClose: () => void; danger?: boolean; wide?: boolean; hideConfirm?: boolean; confirmDisabled?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const f = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); return; }
      if (e.key === 'Tab' && box.current) { const els = [...box.current.querySelectorAll<HTMLElement>('button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter((x) => !x.hasAttribute('disabled')); if (!els.length) return;
        const a = els[0], z = els[els.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    };
    window.addEventListener('keydown', f, true); (box.current?.querySelector<HTMLElement>('input,button.btn,select,textarea') ?? box.current)?.focus();
    return () => { window.removeEventListener('keydown', f, true); opener?.focus?.(); };
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} style={wide ? { width: 'min(760px,100%)', maxHeight: '90vh', overflow: 'auto' } : { maxHeight: '90vh', overflow: 'auto' }}>
        <h3>{title}</h3><div>{children}</div>
        <div className="actions">{!hideConfirm && <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={confirmDisabled}>{confirmLabel}</Button>}<Button variant="ghost" onClick={onClose}>{hideConfirm ? 'إغلاق' : 'إلغاء'}</Button></div>
      </div>
    </div>
  );
}
