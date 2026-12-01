/** Rahaal mark: a crescent over a dotted travel route, on the brand green tile. Same drawing as public/rahaal-logo.svg. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="رحّال" style={{ display: 'block', flex: 'none' }}>
      <rect width="64" height="64" rx="18" fill="#344B46" />
      <path d="M40.5 13.5a17 17 0 1 0 7.2 26.9A14 14 0 0 1 40.5 13.5Z" fill="#FFFFFF" />
      <circle cx="45.5" cy="17.5" r="3" fill="#93C3AA" />
      <path d="M10 52c9-9 17 3 26-4s12-6 18-11" fill="none" stroke="#93C3AA" strokeWidth="3.2" strokeLinecap="round" strokeDasharray="1 6.5" />
    </svg>
  );
}
