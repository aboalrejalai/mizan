import { useEffect, useState } from "react"

export const STAGE_W = 1440
export const STAGE_H = 900

/** Fit the fixed 1440×900 stage inside the window, letterboxed and centred. */
export function useStageScale() {
  const measure = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    const scale = Math.min(w / STAGE_W, h / STAGE_H)
    return { scale, x: (w - STAGE_W * scale) / 2, y: (h - STAGE_H * scale) / 2 }
  }
  const [fit, setFit] = useState(measure)
  useEffect(() => {
    const onResize = () => setFit(measure())
    window.addEventListener("resize", onResize)
    document.addEventListener("fullscreenchange", onResize)
    return () => {
      window.removeEventListener("resize", onResize)
      document.removeEventListener("fullscreenchange", onResize)
    }
  }, [])
  return fit
}
