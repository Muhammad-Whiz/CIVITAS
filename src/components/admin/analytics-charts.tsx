"use client";

/**
 * Pine Hills CMS - analytics charts (spec §30 analytics expansion).
 * Three charts: applications funnel (bar), programme popularity (pie),
 * monthly applications trend (line). All client-side recharts.
 */
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FadeIn } from "@/components/admin/motion-bits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const GOLD = "#f0a500";
const PINE = "#0b1f17";
const PALETTE = [
  "#f0a500",
  "#0b1f17",
  "#2e7d6b",
  "#c98a1f",
  "#5b6f64",
  "#8a6f2a",
  "#1e3b30",
  "#d4a73d",
  "#3d5247",
];

type FunnelDatum = { status: string; label: string; count: number };
type ProgrammeDatum = { program: string; count: number };
type TrendDatum = { month: string; label: string; count: number };

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number | string; payload?: unknown }>;
  label?: string | number;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="font-medium text-foreground">{label}</p>
      <p className="mt-0.5 text-muted-foreground">
        {payload[0]?.name ?? "Count"}: <span className="font-semibold tabular-nums text-foreground">{payload[0]?.value}</span>
      </p>
    </div>
  );
}

function PieTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number | string; payload?: ProgrammeDatum }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload;
  if (!datum) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="font-medium text-foreground">{datum.program}</p>
      <p className="text-muted-foreground">
        Count: <span className="font-semibold tabular-nums text-foreground">{datum.count}</span>
      </p>
    </div>
  );
}

export function AnalyticsCharts({
  funnel,
  programmes,
  trend,
}: {
  funnel: FunnelDatum[];
  programmes: ProgrammeDatum[];
  trend: TrendDatum[];
}) {
  const total = programmes.reduce((acc, p) => acc + p.count, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Funnel - bar */}
      <FadeIn>
        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base">Applications funnel</CardTitle>
            <p className="text-sm text-muted-foreground">Submissions by pipeline status</p>
          </CardHeader>
          <CardContent>
            {funnel.length === 0 || funnel.every((d) => d.count === 0) ? (
              <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                No applications recorded yet.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={funnel} margin={{ top: 8, right: 8, bottom: 8, left: -16 }}>
                    <CartesianGrid stroke="var(--border)" vertical={false} opacity={0.4} />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" interval={0} angle={-20} textAnchor="end" height={50} />
                    <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" allowDecimals={false} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
                    <Bar dataKey="count" name="Applications" fill={GOLD} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </FadeIn>

      {/* Programme popularity - pie */}
      <FadeIn delay={0.05}>
        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base">Programme popularity</CardTitle>
            <p className="text-sm text-muted-foreground">Share of applications by programme</p>
          </CardHeader>
          <CardContent>
            {programmes.length === 0 ? (
              <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                No applications to break down yet.
              </div>
            ) : (
              <div className="flex h-64 w-full items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={programmes}
                      dataKey="count"
                      nameKey="program"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={90}
                      paddingAngle={2}
                      stroke="var(--background)"
                      strokeWidth={2}
                    >
                      {programmes.map((_, i) => (
                        <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
            {programmes.length > 0 ? (
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                {programmes.slice(0, 8).map((p, i) => (
                  <li key={p.program} className="flex items-center gap-2">
                    <span className="size-2.5 shrink-0 rounded-sm" style={{ background: PALETTE[i % PALETTE.length] }} aria-hidden />
                    <span className="truncate text-foreground">{p.program}</span>
                    <span className="ml-auto shrink-0 tabular-nums text-muted-foreground">
                      {total > 0 ? Math.round((p.count / total) * 100) : 0}%
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </CardContent>
        </Card>
      </FadeIn>

      {/* Monthly trend - line */}
      <FadeIn delay={0.1} className="lg:col-span-2">
        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base">Monthly applications trend</CardTitle>
            <p className="text-sm text-muted-foreground">Last 12 months of submissions (rolling)</p>
          </CardHeader>
          <CardContent>
            {trend.length === 0 || trend.every((d) => d.count === 0) ? (
              <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                No submissions in the past year.
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend} margin={{ top: 8, right: 16, bottom: 8, left: -16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.4} vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                    <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" allowDecimals={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="count"
                      name="Applications"
                      stroke={GOLD}
                      strokeWidth={2.5}
                      dot={{ fill: GOLD, strokeWidth: 0, r: 3 }}
                      activeDot={{ r: 5, fill: PINE, stroke: GOLD, strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </FadeIn>
    </div>
  );
}
