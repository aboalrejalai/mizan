import type { CSSProperties } from "react"

/**
 * Stage-only shades, in light mode like every other Mizan screen (owner rule: no dark mode).
 * The shadcn tokens (`bg-card`, `border`, `bg-primary`…) come from the global light theme; these
 * few extras colour the chips, quiet labels and the QR card on the stage.
 */
export const STAGE_THEME = {
  "--stage-soft": "#384250",
  "--stage-dim": "#6C737F",
  "--stage-dim-border": "#D2D6DB",
  "--stage-red-text": "#B42318",
  "--stage-green-text": "#14573A",
  "--stage-green-border": "#B8EACB",
  "--stage-green-bg": "#F3FCF6",
  "--stage-amber-text": "#B54708",
  "--stage-blue-text": "#175CD3",
  "--stage-blue-fill": "#1570EF",
  "--stage-amber-fill": "#DC6803",
  colorScheme: "light",
} as CSSProperties

export type Tone = "neutral" | "danger" | "success" | "info" | "warning"

/** Tinted chip / pill classes per tone, all read from the scoped variables above. */
export const TONE_CHIP: Record<Tone, string> = {
  neutral: "border-border bg-muted text-(--stage-soft)",
  danger: "border-destructive/30 bg-destructive/10 text-(--stage-red-text)",
  success: "border-(--stage-green-border) bg-primary/10 text-(--stage-green-text)",
  info: "border-info/30 bg-(--stage-blue-fill)/10 text-(--stage-blue-text)",
  warning: "border-warning/30 bg-(--stage-amber-fill)/10 text-(--stage-amber-text)",
}

export const TONE_DOT: Record<Tone, string> = {
  neutral: "bg-(--stage-dim)",
  danger: "bg-destructive",
  success: "bg-primary",
  info: "bg-info",
  warning: "bg-warning",
}
