/**
 * The Mizan mark: the bowl of the letter ن is the stand, its dot is the pivot,
 * and the beam with two pans rests on that dot. `tilt` (degrees) lets the
 * big screen reuse the same mark as a live scale.
 */
export function LogoMark({ size = 48, tilt = 0, dot = "var(--mz-amber)" }: { size?: number; tilt?: number; dot?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      {/* bowl of ن */}
      <path d="M14 34c0 10 8 18 18 18s18-8 18-18" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <g transform={`rotate(${tilt} 32 22)`}>
        {/* beam */}
        <path d="M10 22h44" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
        {/* pans */}
        <path d="M10 22v6M54 22v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M5 28h10a5 5 0 0 1-10 0zM49 28h10a5 5 0 0 1-10 0z" fill="currentColor" />
      </g>
      {/* the dot of ن = the pivot */}
      <circle cx="32" cy="22" r="5.5" fill={dot} />
    </svg>
  );
}

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2 text-fg">
      <LogoMark size={size} />
      <span className="font-bold leading-none" style={{ fontSize: size * 0.62 }}>ميزان</span>
    </span>
  );
}
