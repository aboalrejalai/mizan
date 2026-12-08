import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { applyCommand, initialLive, LAST_STEP, type LiveCommand, type LiveState } from "@/live/model"
import { liveTimes, type LiveTimes } from "@/live/time"

/**
 * The demo story clock. One step number (0–7) drives every screen: the console, the stage and the customer
 * phones. It lives in the live room on the local server (Durable Object, `/api/live/ws`), so the presenter
 * moves the stage and every phone that scanned the QR follows in real time. Every step keeps the real time it
 * happened. If the server cannot be reached, it falls back to this browser only (localStorage + BroadcastChannel).
 */
export const STEPS = [
  { id: 0, key: "before", title: "قبل العطل", desc: "الشبكة تعمل بشكل طبيعي." },
  { id: 1, key: "detect", title: "الرصد", desc: "نظام مراقبة الشبكة رصد توقف ثلاثة مواقع خلوية." },
  { id: 2, key: "lines", title: "تحديد الخطوط", desc: "45 خطًا متأثرًا، وفُتحت حالة لكل خط." },
  { id: 3, key: "notify", title: "الإبلاغ", desc: "وصل 37 خطًا عبر التطبيق والبريد. 8 خطوط تُبلَّغ عند العودة." },
  { id: 4, key: "update", title: "التحديث", desc: "أُرسل في موعده: الإصلاح جارٍ والموعد المتوقع لم يتغير." },
  { id: 5, key: "restore", title: "عودة الخدمة", desc: "فريق الألياف لحم الكيبل وعادت الأبراج الثلاثة." },
  { id: 6, key: "settle", title: "أداء الحقوق", desc: "عدم احتساب المدة للخطوط المفوترة، وتمديد صلاحية باقات مسبق الدفع." },
  { id: 7, key: "certs", title: "الشهادات", desc: "شهادة انقطاع موثّقة برمز QR لكل خط." },
] as const

export type StepId = (typeof STEPS)[number]["id"]
export type Phase = "before" | "live" | "restored"

export function phaseOf(step: number): Phase {
  if (step <= 0) return "before"
  return step >= 5 ? "restored" : "live"
}

type Story = {
  step: StepId
  phase: Phase
  /** real time now, «4:05 م» */
  clock: string
  setStep: (s: number) => void
  next: () => void
  prev: () => void
  reset: (visitors?: boolean) => void
  /** the live room: real step times and the phones that joined */
  live: LiveState
  times: LiveTimes
  now: number
  /** connected to the live room on the server */
  online: boolean
  /** this screen may move the story */
  presenter: boolean
}

const StoryContext = createContext<Story | null>(null)
const STORE = "mizan.live.local"
const CHANNEL = "mizan-live"

function readLocal(): LiveState {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) ?? "null") as LiveState | null
    if (s && Array.isArray(s.at) && s.at.length === LAST_STEP + 1) return s
  } catch {
    /* fall through */
  }
  return initialLive()
}

const TOKEN = "mizan.presenter.token"

/** Live room address. On a plain server the presenter keeps a token the server gave it (see server/index.ts). */
function liveUrl(path: string, presenter: boolean, ws = false) {
  const u = new URL(path, window.location.href)
  if (ws) u.protocol = u.protocol === "https:" ? "wss:" : "ws:"
  if (presenter) u.searchParams.set("role", "presenter")
  const key = localStorage.getItem("mizan.presenter.key")
  if (key) u.searchParams.set("key", key)
  const token = localStorage.getItem(TOKEN)
  if (presenter && token) u.searchParams.set("token", token)
  return u.toString()
}

type Incoming = { type?: string; state?: LiveState; presenter?: boolean; token?: string }

/** Screens that ask to drive the story: the stage and the console. Phones never ask. */
const wantsPresenter = () => !window.location.pathname.startsWith("/app") && !window.location.pathname.startsWith("/join") && !window.location.pathname.startsWith("/verify")

export function StoryProvider({ children }: { children: ReactNode }) {
  const [live, setLive] = useState<LiveState>(readLocal)
  const [online, setOnline] = useState(false)
  const [presenter, setPresenter] = useState(true)
  const [now, setNow] = useState(() => Date.now())
  const ws = useRef<WebSocket | null>(null)
  /** WebSockets never opened here (a proxy that drops them): follow and drive over plain HTTP instead. */
  const polling = useRef(false)
  const channel = useRef<BroadcastChannel | null>(null)
  /** The step last asked for, so fast key presses add up before the room answers. */
  const wanted = useRef<number>(live.step)
  useEffect(() => {
    wanted.current = live.step
  }, [live.step, live.v])

  // Real clock: tick every 5 s (times show minutes).
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 5000)
    return () => clearInterval(t)
  }, [])

  const receive = useCallback((msg: Incoming) => {
    if (msg.type !== "state" || !msg.state) return
    setLive(msg.state)
    setNow(Date.now())
    if (typeof msg.presenter === "boolean") setPresenter(msg.presenter)
    if (msg.token) localStorage.setItem(TOKEN, msg.token)
  }, [])

  // Live room connection with reconnect; after two sockets that never opened, poll over HTTP.
  useEffect(() => {
    let stop = false
    let retry = 0
    let neverOpened = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    let ping: ReturnType<typeof setInterval> | undefined
    const poll = async () => {
      if (stop) return
      try {
        const r = await fetch(liveUrl("/api/live/state", wantsPresenter()), { cache: "no-store" })
        const body = (await r.json()) as Incoming & LiveState
        receive(body.state ? body : { type: "state", state: body })
        setOnline(true)
      } catch {
        setOnline(false)
      }
      timer = setTimeout(poll, 1500)
    }
    const connect = () => {
      if (stop) return
      let opened = false
      const sock = new WebSocket(liveUrl("/api/live/ws", wantsPresenter(), true))
      ws.current = sock
      sock.onopen = () => {
        opened = true
        retry = 0
        neverOpened = 0
        setOnline(true)
        ping = setInterval(() => sock.readyState === 1 && sock.send('{"type":"ping"}'), 25_000)
      }
      sock.onmessage = (e) => {
        try {
          receive(JSON.parse(String(e.data)) as Incoming)
        } catch {
          /* ignore */
        }
      }
      sock.onclose = () => {
        clearInterval(ping)
        if (ws.current === sock) ws.current = null
        setOnline(false)
        if (stop) return
        if (!opened && ++neverOpened >= 2) {
          polling.current = true
          void poll()
          return
        }
        setPresenter(wantsPresenter())
        timer = setTimeout(connect, Math.min(5000, 500 * 2 ** retry++))
      }
    }
    connect()
    return () => {
      stop = true
      clearTimeout(timer)
      clearInterval(ping)
      ws.current?.close()
    }
  }, [receive])

  // Offline fallback: share the story between tabs of this browser.
  useEffect(() => {
    const ch = new BroadcastChannel(CHANNEL)
    channel.current = ch
    ch.onmessage = (e: MessageEvent<LiveState>) => {
      if (!ws.current) setLive(e.data)
    }
    return () => ch.close()
  }, [])

  const send = useCallback((c: LiveCommand) => {
    const sock = ws.current
    if (sock && sock.readyState === 1) {
      sock.send(JSON.stringify(c))
      return
    }
    if (polling.current) {
      void fetch(liveUrl("/api/live/cmd", true), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(c) })
        .then((r) => r.json() as Promise<Incoming>)
        .then(receive)
        .catch(() => {})
      return
    }
    setLive((cur) => {
      const next = applyCommand(cur, c, Date.now())
      localStorage.setItem(STORE, JSON.stringify(next))
      channel.current?.postMessage(next)
      return next
    })
  }, [receive])

  const value = useMemo<Story>(() => {
    const step = Math.max(0, Math.min(LAST_STEP, live.step)) as StepId
    const times = liveTimes(live, now)
    return {
      step,
      phase: phaseOf(step),
      clock: times.now,
      setStep: (s) => {
        wanted.current = Math.max(0, Math.min(LAST_STEP, s))
        send({ type: "step", step: wanted.current })
      },
      next: () => {
        wanted.current = Math.min(LAST_STEP, wanted.current + 1)
        send({ type: "step", step: wanted.current })
      },
      prev: () => {
        wanted.current = Math.max(0, wanted.current - 1)
        send({ type: "step", step: wanted.current })
      },
      reset: (visitors) => {
        wanted.current = 0
        send({ type: "reset", visitors })
      },
      live,
      times,
      now,
      online,
      presenter,
    }
  }, [live, now, online, presenter, send])

  return <StoryContext.Provider value={value}>{children}</StoryContext.Provider>
}

export function useStory(): Story {
  const s = useContext(StoryContext)
  if (!s) throw new Error("useStory outside StoryProvider")
  return s
}

/** Real-clock times of the live outage. */
export const useTimes = () => useStory().times
