/** Message chime made with Web Audio (no audio file). iPhone needs one tap first: call unlock() from a tap. */
let ctx: AudioContext | null = null;

export function unlockAudio() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    /* no audio */
  }
}

export function audioReady() {
  return ctx?.state === "running";
}

export function chime(kind: "alert" | "good") {
  if (!ctx || ctx.state !== "running") return;
  const notes = kind === "alert" ? [880, 660] : [523, 659, 784];
  const t0 = ctx.currentTime;
  notes.forEach((f, i) => {
    const o = ctx!.createOscillator();
    const g = ctx!.createGain();
    o.type = "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0 + i * 0.14);
    g.gain.exponentialRampToValueAtTime(0.25, t0 + i * 0.14 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.14 + 0.35);
    o.connect(g).connect(ctx!.destination);
    o.start(t0 + i * 0.14);
    o.stop(t0 + i * 0.14 + 0.4);
  });
}

export function buzz(kind: "alert" | "good") {
  try {
    navigator.vibrate?.(kind === "alert" ? [180, 90, 180] : [80]);
  } catch {
    /* not supported (iPhone) */
  }
}
