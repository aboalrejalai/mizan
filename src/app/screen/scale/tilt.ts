export const MAX_TILT = 14;

/** Degrees the beam tilts toward the "lost" pan. 0 when everything lost was returned. */
export function tilt(lost: number, returned: number): number {
  if (lost <= 0) return 0;
  const gap = Math.min(1, Math.max(0, (lost - returned) / lost));
  return Math.round(gap * MAX_TILT * 100) / 100;
}
