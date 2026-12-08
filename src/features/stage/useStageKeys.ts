import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useStory } from "@/story/story"

export function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void document.documentElement.requestFullscreen?.().catch(() => {})
}

/**
 * The presenter's remote: → or Space next, ← previous, 0 reset (joined phones stay), Shift+0 reset and clear
 * the joined phones, F fullscreen, Q the big QR (StageQr), Esc back to the console. The story lives in the live room, so every open
 * console and phone follows.
 */
export function useStageKeys() {
  const { next, prev, reset } = useStory()
  const navigate = useNavigate()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t?.closest("input, textarea, select, [contenteditable=true]")) return
      switch (true) {
        case e.key === "ArrowRight" || e.code === "Space" || e.key === "PageDown":
          e.preventDefault()
          next()
          break
        case e.key === "ArrowLeft" || e.key === "PageUp":
          e.preventDefault()
          prev()
          break
        case e.key === "0" || e.key === ")" || e.code === "Digit0" || e.code === "Numpad0":
          e.preventDefault()
          reset(e.shiftKey)
          break
        case e.code === "KeyF" || e.key === "f" || e.key === "F":
          toggleFullscreen()
          break
        case e.key === "Escape" && !document.fullscreenElement:
          navigate("/console")
          break
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [next, prev, reset, navigate])
}
