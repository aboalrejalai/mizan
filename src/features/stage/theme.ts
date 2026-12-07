import type { CSSProperties } from "react"

/**
 * The stage is the one dark screen in Mizan (approved boards Stage / StageDone). Its palette is
 * scoped here as CSS variables on the stage wrapper only, so the shadcn tokens (`bg-card`,
 * `text-muted-foreground`, `border`, `bg-primary`…) and the map pins turn dark inside the stage
 * without a global `.dark` class. Values follow the Soft dark ladder used on the boards.
 */
export const STAGE_THEME = {
  "--background": "#080D16",
  "--foreground": "#FFFFFF",
  "--card": "#0B1220",
  "--card-foreground": "#FFFFFF",
  "--popover": "#0B1220",
  "--popover-foreground": "#FFFFFF",
  "--muted": "#1C2536",
  "--muted-foreground": "#B0B8C4",
  "--border": "#2A3447",
  "--input": "#2A3447",
  "--ring": "#3DAF6E",
  "--primary": "#3DAF6E",
  "--primary-foreground": "#0B1220",
  "--destructive": "#F04438",
  "--destructive-foreground": "#FFFFFF",
  "--success": "#47CD89",
  "--warning": "#FDB022",
  "--info": "#53B0FD",
  /* Stage-only shades: soft text on tinted chips, quiet labels, the QR card. */
  "--stage-soft": "#D0D5DD",
  "--stage-dim": "#6B7789",
  "--stage-dim-border": "#3D4A5C",
  "--stage-red-text": "#FDA29B",
  "--stage-green-text": "#88D8AD",
  "--stage-green-border": "#14573A",
  "--stage-green-bg": "#0C1F16",
  "--stage-amber-text": "#FEC84B",
  "--stage-blue-text": "#84CAFF",
  "--stage-blue-fill": "#1570EF",
  "--stage-amber-fill": "#DC6803",
  colorScheme: "dark",
} as CSSProperties

export type Tone = "neutral" | "danger" | "success" | "info" | "warning"

/** Tinted chip / pill classes per tone, all read from the scoped variables above. */
export const TONE_CHIP: Record<Tone, string> = {
  neutral: "border-border bg-muted text-(--stage-soft)",
  danger: "border-destructive/40 bg-destructive/15 text-(--stage-red-text)",
  success: "border-(--stage-green-border) bg-primary/15 text-(--stage-green-text)",
  info: "border-info/40 bg-(--stage-blue-fill)/15 text-(--stage-blue-text)",
  warning: "border-warning/40 bg-(--stage-amber-fill)/15 text-(--stage-amber-text)",
}

export const TONE_DOT: Record<Tone, string> = {
  neutral: "bg-(--stage-dim)",
  danger: "bg-destructive",
  success: "bg-primary",
  info: "bg-info",
  warning: "bg-warning",
}
