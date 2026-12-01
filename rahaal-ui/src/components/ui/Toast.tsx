import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { Modal } from './Modal';
import { TextInput } from './Field';
type T = { id: number; text: string; error?: boolean };
const Ctx = createContext<(text: string, error?: boolean) => void>(() => {});
export const useToast = () => useContext(Ctx);

type ConfirmOpts = { title: string; text?: string; label?: string; danger?: boolean };
type AskOpts = { title: string; label: string; confirmLabel?: string };
type Dlg = { kind: 'confirm'; o: ConfirmOpts; yes: () => void } | { kind: 'ask'; o: AskOpts; yes: (v: string) => void };
const DlgCtx = createContext<{ confirm: (o: ConfirmOpts, yes: () => void) => void; ask: (o: AskOpts, yes: (v: string) => void) => void }>({ confirm: () => {}, ask: () => {} });
/** In-app confirmation dialog (used for every delete / cancel). */
export const useConfirm = () => useContext(DlgCtx).confirm;
/** In-app single-field input dialog (replaces the browser prompt). */
export const useAsk = () => useContext(DlgCtx).ask;

function AskBody({ label, onChange }: { label: string; onChange: (v: string) => void }) {
  const [v, setV] = useState('');
  return <TextInput id="ask-in" label={label} value={v} onChange={(x) => { setV(x); onChange(x); }} />;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<T[]>([]);
  const [dlg, setDlg] = useState<Dlg | null>(null);
  const [val, setVal] = useState('');
  const push = useCallback((text: string, error?: boolean) => {
    const id = Date.now() + Math.random(); setItems((s) => [...s, { id, text, error }]);
    setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), 3800);
  }, []);
  const confirm = useCallback((o: ConfirmOpts, yes: () => void) => setDlg({ kind: 'confirm', o, yes }), []);
  const ask = useCallback((o: AskOpts, yes: (v: string) => void) => { setVal(''); setDlg({ kind: 'ask', o, yes }); }, []);
  const close = () => setDlg(null);
  /* a message belongs to the page where it happened: clear toasts when the route changes */
  useEffect(() => { const f = () => setItems([]); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  return (<Ctx.Provider value={push}><DlgCtx.Provider value={{ confirm, ask }}>{children}
    {dlg?.kind === 'confirm' && <Modal title={dlg.o.title} danger={dlg.o.danger ?? true} confirmLabel={dlg.o.label ?? 'تأكيد'} onConfirm={() => { const y = dlg.yes; close(); y(); }} onClose={close}>{dlg.o.text && <p style={{ margin: 0 }}>{dlg.o.text}</p>}</Modal>}
    {dlg?.kind === 'ask' && <Modal title={dlg.o.title} confirmLabel={dlg.o.confirmLabel ?? 'تأكيد'} onConfirm={() => { const y = dlg.yes; const v = val; close(); y(v); }} onClose={close}><AskBody label={dlg.o.label} onChange={setVal} /></Modal>}
    <div className="toasts" aria-live="polite">{items.map((t) => <div key={t.id} className={`toast ${t.error ? 'error' : ''}`} role={t.error ? 'alert' : 'status'}>{t.text}</div>)}</div></DlgCtx.Provider></Ctx.Provider>);
}
