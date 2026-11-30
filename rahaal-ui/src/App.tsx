import { ComponentType } from 'react';
import { useHashRoute } from './lib/router';
import { useData } from './data/store';
import { AppShell, Crumb } from './shell/AppShell';
import { MODULES } from './shell/modules';
import { Placeholder } from './modules/Placeholder';
import { DesignSystem } from './design-system/DesignSystem';
import type { AppData } from './data/types';
export interface PageProps { seg: string[]; params: URLSearchParams; go: (p: string) => void }
interface ModuleFile { default: ComponentType<PageProps>; crumbs?: (seg: string[], data: AppData) => Crumb[] }
/** Every module lives in src/modules/<id>/index.tsx and plugs in here automatically. */
const FILES = import.meta.glob<ModuleFile>('./modules/*/index.tsx', { eager: true });
const byId: Record<string, ModuleFile> = {};
Object.entries(FILES).forEach(([k, v]) => { byId[k.split('/')[2]] = v; });
export default function App() {
  const [route, go] = useHashRoute(); const { data, reset } = useData();
  const [path, qs] = route.split('?'); const params = new URLSearchParams(qs ?? ''); const seg = path.split('/').filter(Boolean);
  const mod = MODULES.find((m) => m.id === seg[0]) ?? (seg[0] === 'design-system' ? null : MODULES[0]);
  const crumbs: Crumb[] = [{ label: 'الرئيسية', path: '/trips' }]; let body;
  if (!mod) { crumbs.push({ label: 'نظام التصميم' }); body = <DesignSystem />; }
  else { const f = byId[mod.id]; const Page = f?.default;
    crumbs.push(...(f?.crumbs ? f.crumbs(seg, data) : [{ label: mod.label }]));
    body = Page ? <Page key={mod.id + (seg[0] === 'trips' ? route : '')} seg={seg} params={params} go={go} /> : <Placeholder m={mod} />; }
  return <AppShell route={'/' + (seg[0] ?? 'trips')} fullRoute={route} go={go} crumbs={crumbs} onReset={() => { reset(); go('/trips'); }}>{body}</AppShell>;
}
