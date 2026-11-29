import { useEffect, useState } from 'react';
export function useHashRoute(): [string, (p: string) => void] {
  const get = () => window.location.hash.replace(/^#/, '') || '/trips';
  const [route, setRoute] = useState(get);
  useEffect(() => { const f = () => setRoute(get()); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  return [route, (p) => { window.location.hash = p; }];
}
