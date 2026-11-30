/** Central state + localStorage persistence. Replace the reducers with API calls later; the shapes mirror the planned API. */
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { AppData } from './types';
import { seed } from '../test-data/seed';
export const emptyData = (): AppData => ({ flights: [], hotels: [], supervisors: [], trips: [], groups: [], customers: [], enrollments: [], requests: [], settlements: [], finTx: [], messages: [], employees: [], attendance: [], penalties: [], bonuses: [], devices: [], payments: [], tasks: [], taskWarnings: [] });
const KEY = 'rahaal-ui-v3';
const load = (): AppData => { try { const raw = localStorage.getItem(KEY); if (raw) return { ...emptyData(), ...(JSON.parse(raw) as AppData) }; } catch { /* ignore corrupt storage */ } return emptyData(); };
interface Ctx { data: AppData; update: (fn: (d: AppData) => AppData) => void; reset: () => void; loadTestData: () => void; }
const C = createContext<Ctx>(null as never);
export const useData = () => useContext(C);
export const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full or blocked */ } }, [data]);
  const value = useMemo<Ctx>(() => ({ data, update: (fn) => setData((d) => fn(d)), reset: () => { localStorage.removeItem(KEY); setData(emptyData()); }, loadTestData: () => setData(seed()) }), [data]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
