# Mizan UI build — shared brief for every screen agent

The owner approved the Claude Design boards in `design/*.dc.html` (static inline-styled HTML, Arabic RTL).
A screenshot of every board is in `design/_shots/<Board>.png`. Rebuild the boards you are given as real React
pages that look like the board: same layout, same content, same hierarchy, same copy, same numbers.

## Hard rules
- **Light mode only.** No dark mode, no theme toggle, no `dark:` classes. (Exception: the stage screens are dark by design and approved.)
- **Real shadcn/ui components** from `src/components/ui/*` (Card, Badge, Button, Table, Tabs, Progress, Switch, Select,
  Dialog, Sheet, Tooltip, ToggleGroup, Checkbox, Avatar, Separator, Chart (recharts), Command…). Do not hand-roll what a
  component already does. Icons: `lucide-react` only.
- **Saudi Soft tokens**, never raw hex for UI colour: `bg-primary`, `text-primary`, `bg-primary/10`, `text-muted-foreground`,
  `text-destructive`/`bg-destructive/10`, `text-warning`/`bg-warning/10`, `text-success`, `text-info`/`bg-info/10`,
  `border`, `bg-card`, `bg-muted`. Radius from tokens (`rounded-xl` cards, `rounded-lg` controls). Font is IBM Plex Sans Arabic (already global).
- **RTL**: logical classes only (`ms/me/ps/pe/start/end/text-start`). Arabic-Indic digits in copy as on the boards
  (use `fmt()`/`AR` from `src/data/demo.ts`); Latin for IDs, masked numbers and URLs (`dir="ltr"` on those spans).
- Reuse `PageHeader` and `KpiCard` from `src/components/shell/` (Takwin recipes). Console pages render inside the shell
  (`ConsoleLayout`: sidebar + header already done) — your page returns only the content area.
- Shared, read-only for you (do NOT edit; if you need a change, say so in your report):
  - `src/data/demo.ts` — shared facts (incident, 45 lines, 28 postpaid / 17 prepaid, customers نورة/سلطان/ريم, bill, cert id).
  - `src/story/story.tsx` — `useStory()` → `{ step (0–7), phase: "before"|"live"|"restored", clock, next, prev, setStep }`.
    The boards show two moments: **live** (11:05, step 4) and **restored** (1:20 pm, step 7). Your screens must follow
    the story: show the live variant while `phase !== "restored"` and the restored variant after; where a board shows
    progress through the 7 steps (timeline, stepper, notifications), drive it from `step`.
  - `src/components/map/IncidentMap.tsx` — the live MapLibre/OpenFreeMap map (props: `view`, `restored`, `dark`, `layers`,
    `pins: "full"|"compact"|"none"`, `interactive`, `className`, `children` overlay). Give it an explicit height.
  - `src/components/shell/*`, `src/components/ui/*`, `src/App.tsx` (routes already exist), `src/styles/index.css`.
- Put page code in your page files and helpers in your own folder (named in your task). Keep pages readable: split big
  boards into small components in your folder.
- **No git commands that change anything** (no commit, stash, checkout, reset). **No push, no deploy, no package installs**
  (if you truly need a package, stop and report). Don't touch `worker/`, `src/core/`.
- The dev server is already running at http://localhost:5173 — do not start or stop another one.

## Check your work
1. `bunx tsc -b` must pass (run it from the repo root).
2. In the built-in browser (`mcp__Claude_Browser__*` tools): open **your own new tab** with `tabs_create` and pass its
   `tabId` to every call (other agents share the browser). `resize_window` that tab to 1440×900 (phone screens: 390×844),
   navigate to your route, wait for the map tiles, screenshot, and compare side by side with `design/_shots/<Board>.png`
   (Read the PNG). Fix differences in layout, spacing, copy and numbers until it matches. Check both story moments: set the
   step with `localStorage.setItem("mizan.story.step","4")` / `"7"` via `javascript_tool` then reload.
3. Check the console for errors (`read_console_messages`). Close your tab when done.

## Report back
Files you created, which boards are done, what differs from the board and why, anything not done. Keep it short.
