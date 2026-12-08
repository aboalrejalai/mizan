import { useMemo } from "react";
import { renderSVG } from "uqr";

/**
 * QR code as inline SVG; always dark-on-white so every phone camera reads it.
 * (Copied from src/app/ui/Qr.tsx; QR colours are fixed on purpose, not theme tokens.)
 */
export function Qr({ value, size = 180, label }: { value: string; size?: number; label?: string }) {
  const svg = useMemo(() => renderSVG(value, { border: 2, whiteColor: "#ffffff", blackColor: "#0b1426" }), [value]);
  return (
    <div
      role="img"
      aria-label={label ?? value}
      data-qr={value}
      className="shrink-0 rounded-lg overflow-hidden bg-white [&>svg]:block [&>svg]:w-full [&>svg]:h-full"
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
