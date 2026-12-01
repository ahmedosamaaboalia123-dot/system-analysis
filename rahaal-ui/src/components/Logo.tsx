/** Rahaal mark: a white crescent on the brand green tile. Same drawing as public/rahaal-logo.svg. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="رحّال" style={{ display: 'block', flex: 'none' }}>
      <rect width="64" height="64" rx="18" fill="#344B46" />
      <path d="M38 14.5a18 18 0 1 0 8.5 28.4A15 15 0 0 1 38 14.5Z" fill="#FFFFFF" transform="translate(-1.5 3.5)" />
    </svg>
  );
}
