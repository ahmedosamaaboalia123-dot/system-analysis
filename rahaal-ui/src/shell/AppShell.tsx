import { ReactNode, useEffect, useRef, useState } from 'react';
import { Icon } from '../icons/Icon';
import { MODULES } from './modules';
import { BRAND } from '../lib/brand';
import { Logo } from '../components/Logo';
export interface Crumb { label: string; path?: string }
export { MODULES } from './modules';
export function AppShell({ route, fullRoute, go, crumbs, children, onReset }: { route: string; fullRoute: string; go: (p: string) => void; crumbs: Crumb[]; children: ReactNode; onReset: () => void }) {
  const [openIds, setOpenIds] = useState<string[]>([]); const toggleSub = (id: string) => setOpenIds((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id])); const [expanded, setExpanded] = useState(true); const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false); const [pop, setPop] = useState<'' | 'n' | 'u' | 'q'>('');
  const ws = useRef<HTMLDivElement>(null); const search = useRef<HTMLInputElement>(null);
  useEffect(() => { ws.current?.scrollTo({ top: 0 }); setScrolled(false); }, [route]);
  useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search.current?.focus(); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') { e.preventDefault(); setExpanded((x) => !x); } }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);
  useEffect(() => { const f = () => setPop(''); window.addEventListener('click', f); return () => window.removeEventListener('click', f); }, []);
  const nav = (p: string) => { go(p); setMobile(false); };
  return (
    <div className={`shell ${expanded ? '' : 'collapsed'}`}>
      {mobile && <div className="sb-backdrop" onClick={() => setMobile(false)} />}
      <aside className={`sidebar ${mobile ? 'open' : ''}`} aria-label="القائمة الرئيسية">
        <div className="sb-top"><button className="icon-btn" aria-label="توسيع أو طي القائمة (Ctrl+B)" aria-expanded={expanded} onClick={() => (window.innerWidth <= 900 ? setMobile(false) : setExpanded(!expanded))}><Icon name="menu" /></button><span className="sb-title">القائمة الرئيسية</span></div>
        <div className="brand"><div className="brand-mark" aria-hidden><Logo size={40} /></div><div className="brand-text"><div className="brand-name">{BRAND.name}</div><small>{BRAND.tagline}</small></div></div>
        <nav className="nav-group"><div className="nav-group-title">أقسام النظام</div>
          {MODULES.map((m) => { const cur = route.startsWith(m.path); const hasSub = m.children.length > 0; const isOpen = expanded && hasSub && openIds.includes(m.id); return (
            <div key={m.id} className="nav-section">
              <div className="nav-row">
                <button className="nav-item" aria-current={cur ? 'page' : undefined} title={m.label}
                  onClick={(e) => { e.stopPropagation(); nav(m.path); }}>
                  <Icon name={m.icon} /><span className="nav-label">{m.label}</span><span className="tip">{m.label}</span></button>
                {hasSub && <button className="nav-toggle" aria-label={(isOpen ? 'طي ' : 'توسيع ') + m.label} aria-expanded={isOpen} onClick={(e) => { e.stopPropagation(); toggleSub(m.id); }}><span className="nav-chevron"><Icon name="chevron" size={16} /></span></button>}
              </div>
              {isOpen && <div className="nav-sub">{m.children.map((c) => (<button key={c.label} className="nav-item" aria-current={fullRoute === c.path ? 'page' : undefined} onClick={(e) => { e.stopPropagation(); nav(c.path); }}><span className="nav-label">{c.label}</span></button>))}</div>}
            </div>); })}
        </nav>
      </aside>
      <header className="header">
        <div className="hleft">
        <button className="icon-btn mobile-only" style={{ display: window.innerWidth <= 900 ? 'grid' : 'none' }} aria-label="فتح القائمة" onClick={() => setMobile(true)}><Icon name="menu" /></button>
        <div className="crumb" aria-label="مسار الصفحة">{crumbs.map((c, i) => (<span key={i} style={{ display: 'flex', gap: 6 }}>{i > 0 && <span>/</span>}{c.path && i < crumbs.length - 1 ? <button onClick={() => go(c.path!)}>{c.label}</button> : <span>{c.label}</span>}</span>))}</div>
        </div>
        <div className="hsearch"><input ref={search} aria-label="بحث سريع" placeholder="بحث سريع عن رحلة..." onKeyDown={(e) => { if (e.key === 'Enter') { go('/trips?q=' + encodeURIComponent((e.target as HTMLInputElement).value)); } }} /><Icon name="search" /><kbd>Ctrl+K</kbd></div>
        <div className="hactions">        <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
          <button className="icon-btn" aria-label="إنشاء سريع" onClick={() => setPop(pop === 'q' ? '' : 'q')}><Icon name="plus" /></button>
          {pop === 'q' && <div className="pop"><b>إنشاء سريع</b><button className="row" onClick={() => { setPop(''); go('/trips?new=1'); }}>رحلة جديدة</button><button className="row" onClick={() => { setPop(''); go('/trips?new=trial'); }}>رحلة تجريبية</button></div>}
        </div>
        <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
          <button className="icon-btn" aria-label="الإشعارات" onClick={() => setPop(pop === 'n' ? '' : 'n')}><Icon name="bell" /><span className="dot" /></button>
          {pop === 'n' && <div className="pop"><b>الإشعارات</b><p style={{ margin: '6px 0', color: 'var(--muted)' }}>لا توجد إشعارات</p><button className="row" onClick={() => { setPop(''); go('/trips'); }}>تحذيرات الرحلات تظهر داخل لوحة متابعة كل رحلة</button></div>}
        </div>
        <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
          <button className="icon-btn" aria-label="الحساب" onClick={() => setPop(pop === 'u' ? '' : 'u')}><Icon name="user" /></button>
          {pop === 'u' && <div className="pop"><b>موظف الرحلات</b><p style={{ margin: '6px 0', color: 'var(--muted)' }}>مستخدم النظام.</p><button className="row" onClick={() => { setPop(''); go('/design-system'); }}>نظام التصميم</button><button className="row" onClick={() => { setPop(''); onReset(); }}>مسح كل البيانات</button></div>}
        </div>
        </div>
      </header>
      <main className={`workspace ${scrolled ? 'scrolled' : ''}`} ref={ws} onScroll={(e) => setScrolled((e.target as HTMLElement).scrollTop > 2)}><div className="content">{children}</div></main>
    </div>
  );
}
