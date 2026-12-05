/** Central state + localStorage persistence. Replace the reducers with API calls later; the shapes mirror the planned API. */
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { AppData } from './types';
import { seed } from '../test-data/seed';
export const emptyData = (): AppData => ({ flights: [], hotels: [], supervisors: [], trips: [], groups: [], customers: [], enrollments: [], requests: [], settlements: [], finTx: [], messages: [], employees: [], attendance: [], penalties: [], bonuses: [], devices: [], payments: [], tasks: [], taskWarnings: [] });
const KEY = 'rahaal-ui-v3';
/** '1' while the screens show the demo data from src/test-data (never real operational data). */
const DEMO = 'rahaal-ui-demo';
export const isDemo = () => { try { return localStorage.getItem(DEMO) === '1'; } catch { return false; } };
/** First visit in a browser gets the demo data so the screens can be tried out; after a reset the app stays empty. */
const load = (): AppData => { try { const raw = localStorage.getItem(KEY); if (raw) return { ...emptyData(), ...(JSON.parse(raw) as AppData) }; } catch { /* ignore corrupt storage */ }
  try { localStorage.setItem(DEMO, '1'); } catch { /* ignore */ } return seed(); };
interface Ctx { data: AppData; update: (fn: (d: AppData) => AppData) => void; reset: () => void; loadTestData: () => void; }
const C = createContext<Ctx>(null as never);
export const useData = () => useContext(C);
export const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full or blocked */ } }, [data]);
  const value = useMemo<Ctx>(() => ({ data, update: (fn) => setData((d) => fn(d)), reset: () => { try { localStorage.removeItem(KEY); localStorage.setItem(DEMO, '0'); } catch { /* ignore */ } setData(emptyData()); }, loadTestData: () => { try { localStorage.setItem(DEMO, '1'); } catch { /* ignore */ } setData(seed()); } }), [data]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
