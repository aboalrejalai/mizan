import { useMemo, useState } from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { fmt } from "@/data/demo"
import { useStory } from "@/story/story"
import { chartSeries } from "../data"
import { SectionCard } from "../section-card"

const config = {
  affected: { label: "خطوط متأثرة", color: "var(--chart-2)" },
  settled: { label: "خطوط أُدّي حقها تلقائيًا", color: "var(--chart-1)" },
} satisfies ChartConfig

const RANGES = [
  { days: 7, label: "7 أيام" },
  { days: 30, label: "30 يومًا" },
  { days: 90, label: "90 يومًا" },
] as const

/** «الخطوط المتأثرة وأداء الحقوق»: daily affected lines vs lines settled automatically. */
export function AffectedChartCard() {
  const [days, setDays] = useState<7 | 30 | 90>(30)
  const { now } = useStory()
  const today = new Date(now).toDateString()
  const data = useMemo(() => chartSeries(days, new Date(today).getTime()), [days, today])
  const totals = useMemo(
    () => ({
      affected: data.reduce((n, d) => n + d.affected, 0),
      settled: data.reduce((n, d) => n + (d.settled ?? 0), 0),
    }),
    [data],
  )
  const ticks = useMemo(() => {
    // Every week from the first day (every three weeks on 90 days), and today.
    const step = days === 7 ? 1 : days === 30 ? 7 : 21
    return data.filter((_, i) => i === data.length - 1 || (i % step === 0 && data.length - 1 - i >= step / 2)).map((d) => d.day)
  }, [data, days])

  return (
    <SectionCard
      title="الخطوط المتأثرة وأداء الحقوق"
      description="يوميًا · حقوق اليوم تُقيَّد عند عودة الخدمة"
      action={
        <Tabs dir="rtl" value={String(days)} onValueChange={(v) => setDays(Number(v) as 7 | 30 | 90)}>
          <TabsList className="rounded-lg">
            {RANGES.map((r) => (
              <TabsTrigger key={r.days} value={String(r.days)} className="rounded-md px-3">
                {r.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      }
      contentClassName="grid gap-3"
    >
      <ChartContainer config={config} className="aspect-auto h-[240px] w-full" dir="ltr">
        <AreaChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="day" ticks={ticks} tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" />
          <YAxis
            orientation="right"
            ticks={[0, 150, 300, 450]}
            domain={[0, 450]}
            tickFormatter={(v: number) => fmt(v)}
            tickLine={false}
            axisLine={false}
            width={32}
          />
          <ChartTooltip cursor content={<ChartTooltipContent indicator="dot" />} />
          <Area dataKey="affected" type="linear" stroke="var(--color-affected)" fill="var(--color-affected)" fillOpacity={0.28} strokeWidth={2} />
          <Area dataKey="settled" type="linear" stroke="var(--color-settled)" fill="var(--color-settled)" fillOpacity={0.16} strokeWidth={2} connectNulls={false} />
        </AreaChart>
      </ChartContainer>
      <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-[3px] bg-chart-2" />
          خطوط متأثرة · {fmt(totals.affected)}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-[3px] bg-chart-1" />
          خطوط أُدّي حقها تلقائيًا · {fmt(totals.settled)}
        </li>
      </ul>
    </SectionCard>
  )
}
