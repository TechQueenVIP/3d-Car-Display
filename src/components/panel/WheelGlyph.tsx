interface WheelGlyphProps {
  type: 'sport' | 'aero';
  active: boolean;
  className?: string;
}

const SPOKES = Array.from({ length: 10 }, (_, index) => index * 36);
const BLADES = Array.from({ length: 9 }, (_, index) => {
  const start = (index * 40 * Math.PI) / 180;
  const end = start + (26 * Math.PI) / 180;
  return {
    x1: 36 + Math.cos(start) * 8,
    y1: 36 + Math.sin(start) * 8,
    x2: 36 + Math.cos(end) * 24,
    y2: 36 + Math.sin(end) * 24,
  };
});

export function WheelGlyph({ type, active, className }: WheelGlyphProps) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      <circle cx="36" cy="36" r="32.5" stroke="currentColor" strokeOpacity="0.18" strokeWidth="4" />
      <circle cx="36" cy="36" r="27" stroke="currentColor" strokeOpacity="0.82" strokeWidth="2" />
      {type === 'sport' ? (
        <g stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" opacity="0.92">
          {SPOKES.map((angle) => (
            <line key={angle} x1="36" y1="36" x2="36" y2="11.5" transform={`rotate(${angle} 36 36)`} />
          ))}
        </g>
      ) : (
        <>
          <circle cx="36" cy="36" r="23.5" fill="currentColor" fillOpacity={active ? 0.16 : 0.09} />
          <g stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" opacity="0.94">
            {BLADES.map((blade) => (
              <line key={`${blade.x1}-${blade.y1}`} x1={blade.x1} y1={blade.y1} x2={blade.x2} y2={blade.y2} />
            ))}
          </g>
        </>
      )}
      <circle cx="36" cy="36" r="7" fill="var(--glass-2)" stroke="currentColor" strokeWidth="2" />
      <circle cx="36" cy="36" r={active ? 2.4 : 1.6} fill={active ? 'var(--accent)' : 'currentColor'} />
    </svg>
  );
}
