import { ReactNode, useEffect, useRef, useState } from 'react';
import { Icon, IconName } from '../ui/Icon';
import { BRAND } from '../../lib/brand';
export interface Crumb { label: string; path?: string }
type Item = { path: string; label: string; icon: IconName; ready: boolean; reason?: string };
/** Module registry. Only Trips is built; others are disabled with a reason (no dead buttons). Order follows the spec: trips, flights, hotels, staff, customers, tasks. */
export const MODULES: Item[] = [
  { path: '/trips', label: 'الرحلات', icon: 'trips', ready: true },
  { path: '/flights', label: 'الطيران', icon: 'plane', ready: false, reason: 'موديول الطيران غير متاح في هذا النموذج' },
  { path: '/hotels', label: 'الفنادق', icon: 'hotel', ready: false, reason: 'موديول الفنادق غير متاح في هذا النموذج' },
  { path: '/customers', label: 'العملاء والمعتمرون', icon: 'customers', ready: true },
  { path: '/bookings', label: 'الحجوزات والمدفوعات', icon: 'doc', ready: true },
  { path: '/supervisors', label: 'المشرفون', icon: 'users', ready: false, reason: 'لا تتوفر مواصفات المشرفين في الحزمة' },
  { path: '/tasks', label: 'المهام', icon: 'check', ready: false, reason: 'موديول المهام غير متاح في هذا النموذج' },
  { path: '/design-system', label: 'نظام التصميم', icon: 'palette', ready: true },
];
export function AppShell({ route, go, crumbs, children, onReset }: { route: string; go: (p: string) => void; crumbs: Crumb[]; children: ReactNode; onReset: () => void }) {
  const [expanded, setExpanded] = useState(false); const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false); const [pop, setPop] = useState<'' | 'n' | 'u' | 'q'>('');
  const ws = useRef<HTMLDivElement>(null); const search = useRef<HTMLInputElement>(null);
  useEffect(() => { ws.current?.scrollTo({ top: 0 }); setScrolled(false); }, [route]);
  useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search.current?.focus(); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') { e.preventDefault(); setExpanded((x) => !x); } }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);
  useEffect(() => { const f = () => setPop(''); window.addEventListener('click', f); return () => window.removeEventListener('click', f); }, []);
  const nav = (p: string) => { go(p); setMobile(false); };
  return (
    <div className={`shell ${expanded ? '' : 'collapsed'}`}>
      <aside className={`sidebar ${mobile ? 'open' : ''}`} aria-label="القائمة الرئيسية">
        <div className="sb-top"><button className="icon-btn" aria-label="توسيع أو طي القائمة (Ctrl+B)" aria-expanded={expanded} onClick={() => (window.innerWidth <= 900 ? setMobile(false) : setExpanded(!expanded))}><Icon name="menu" /></button><span className="sb-title">القائمة الرئيسية</span></div>
        <div className="brand"><div className="brand-mark" aria-hidden>{BRAND.mark}</div><div className="brand-text"><div className="brand-name">{BRAND.name}</div><small>{BRAND.tagline}</small></div></div>
        <nav className="nav-group"><div className="nav-group-title">أقسام النظام</div>
          {MODULES.map((i) => (
            <button key={i.path} className="nav-item" aria-current={route.startsWith(i.path) ? 'page' : undefined} disabled={!i.ready} title={i.ready ? i.label : i.reason}
              onClick={() => i.ready && nav(i.path)}><Icon name={i.icon} /><span className="nav-label">{i.label}</span>{!i.ready && <span className="nav-soon">غير متاح</span>}<span className="tip">{i.label}</span></button>))}
        </nav>
      </aside>
      <header className="header">
        <button className="icon-btn mobile-only" style={{ display: window.innerWidth <= 900 ? 'grid' : 'none' }} aria-label="فتح القائمة" onClick={() => setMobile(true)}><Icon name="menu" /></button>
        <div className="crumb" aria-label="مسار الصفحة">{crumbs.map((c, i) => (<span key={i} style={{ display: 'flex', gap: 6 }}>{i > 0 && <span>/</span>}{c.path && i < crumbs.length - 1 ? <button onClick={() => go(c.path!)}>{c.label}</button> : <span>{c.label}</span>}</span>))}</div>
        <div className="hsearch"><input ref={search} aria-label="بحث سريع" placeholder="بحث سريع عن رحلة..." onKeyDown={(e) => { if (e.key === 'Enter') { go('/trips?q=' + encodeURIComponent((e.target as HTMLInputElement).value)); } }} /><Icon name="search" /><kbd>Ctrl+K</kbd></div>
        <span className="spacer" />
        <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
          <button className="icon-btn" aria-label="إنشاء سريع" onClick={() => setPop(pop === 'q' ? '' : 'q')}><Icon name="plus" /></button>
          {pop === 'q' && <div className="pop"><b>إنشاء سريع</b><button className="row" onClick={() => { setPop(''); go('/trips?new=1'); }}>رحلة جديدة</button><button className="row" onClick={() => { setPop(''); go('/trips?new=trial'); }}>رحلة تجريبية</button></div>}
        </div>
        <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
          <button className="icon-btn" aria-label="الإشعارات" onClick={() => setPop(pop === 'n' ? '' : 'n')}><Icon name="bell" /><span className="dot" /></button>
          {pop === 'n' && <div className="pop"><b>الإشعارات</b><p style={{ margin: '6px 0', color: 'var(--muted)' }}>إشعارات توضيحية للنموذج</p><button className="row" onClick={() => { setPop(''); go('/trips'); }}>تحذيرات الرحلات تظهر داخل لوحة متابعة كل رحلة</button></div>}
        </div>
        <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
          <button className="icon-btn" aria-label="الحساب" onClick={() => setPop(pop === 'u' ? '' : 'u')}><Icon name="user" /></button>
          {pop === 'u' && <div className="pop"><b>موظف الرحلات</b><p style={{ margin: '6px 0', color: 'var(--muted)' }}>حساب تجريبي، بيانات اصطناعية.</p><button className="row" onClick={() => { setPop(''); onReset(); }}>إعادة ضبط بيانات العرض</button></div>}
        </div>
      </header>
      <main className={`workspace ${scrolled ? 'scrolled' : ''}`} ref={ws} onScroll={(e) => setScrolled((e.target as HTMLElement).scrollTop > 2)}><div className="content">{children}</div></main>
    </div>
  );
}
