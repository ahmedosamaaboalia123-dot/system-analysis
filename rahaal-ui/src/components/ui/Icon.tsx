/** One icon set for the whole app (sidebar, buttons, modules). Add new names here only. */
const P: Record<string, string> = {
  home: 'M3 11l9-7 9 7M5 10v9a1 1 0 001 1h12a1 1 0 001-1v-9M9 20v-6h6v6',
  trips: 'M2 16l20-8M3 21l3.5-7.5M14 9l5 5M9 13l2 7 3-4 4-3z',
  users: 'M16 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M9.5 11a3 3 0 100-6 3 3 0 000 6M22 21v-2a4 4 0 00-3-3.9M16 4.1a4 4 0 010 7.8',
  booking: 'M4 4h16v16H4zM8 2v4M16 2v4M4 10h16M8 14h3',
  hotel: 'M3 21V7a2 2 0 012-2h8a2 2 0 012 2v14M15 11h4a2 2 0 012 2v8M3 21h18M7 9h4M7 13h4M7 17h4',
  plane: 'M10 14L3 11l1-2 8 1 5-6 2 1-3 7 5 3-1 2-6-1-2 5-2-1z',
  bus: 'M5 4h14a2 2 0 012 2v10H3V6a2 2 0 012-2zM3 11h18M7 20v-4M17 20v-4M7.5 13.5h.01M16.5 13.5h.01',
  wallet: 'M3 7a2 2 0 012-2h14v4M3 7v11a2 2 0 002 2h16V9H5a2 2 0 01-2-2M17 14.5h.01',
  doc: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6',
  chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  plus: 'M12 5v14M5 12h14',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16M21 21l-4.3-4.3',
  bell: 'M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0',
  chevron: 'M9 6l6 6-6 6',
  back: 'M9 6l6 6-6 6',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z',
  trash: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  check: 'M5 13l4 4L19 7',
  x: 'M6 6l12 12M18 6L6 18',
  sort: 'M8 9l4-4 4 4M8 15l4 4 4-4',
  calendar: 'M4 5h16v15H4zM8 3v4M16 3v4M4 10h16',
  download: 'M12 4v12M7 11l5 5 5-5M4 20h16',
  customers: 'M12 12a4 4 0 100-8 4 4 0 000 8M4 21a8 8 0 0116 0',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8M4 21a8 8 0 0116 0',
  palette: 'M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2s0-2 1.5-2h2a3 3 0 003-3 9 9 0 00-8-11zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01',
  warn: 'M12 3l10 18H2zM12 10v5M12 18h.01',
  link: 'M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1',
  kaaba: 'M4 8l8-4 8 4v10l-8 4-8-4zM4 8l8 4 8-4M12 12v10',
};
export type IconName = keyof typeof P;
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (<svg className="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d={P[name]} /></svg>);
}
