"use client";

/**
 * Pine Hills CMS - premium charts (recharts) tuned for dark obsidian panel.
 * Enrollment trends, fee collection, attendance, program distribution.
 */
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  Radar,
  RadarChart,
  PolarGrid,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const GOLD = "#B8941F";
const GOLD_SOFT = "#E8D9A8";
const EMERALD = "#2E7D6B";
const PINE = "#1B2D1B";
const IVORY = "#9A958C";
const PALETTE = [
  "#B8941F",
  "#2E7D6B",
  "#3D7AA8",
  "#C98A1F",
  "#7C5C9A",
  "#8C6F12",
  "#5DA896",
  "#D9A845",
];

interface TooltipDatum {
  name?: string;
  value?: number | string;
  payload?: Record<string, unknown>;
}

function TooltipBox({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipDatum[];
  label?: string | number;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-[#232323] bg-[#181818] px-3 py-2 text-xs shadow-xl">
      {label ? <p className="font-medium text-[#F8F6F0]">{label}</p> : null}
      {payload.map((entry, i) => (
        <p key={i} className="mt-0.5 text-[#9A958C]">
          {entry.name ?? "Value"}:{" "}
          <span className="font-semibold tabular-nums text-[#F8F6F0]">{entry.value}</span>
        </p>
      ))}
    </div>
  );
}

const axisProps = {
  tick: { fontSize: 11, fill: "#6E6A63" },
  stroke: "#1F1F1F",
  tickLine: false,
} as const;

/* ---------------- Enrollment trend ---------------- */

export function EnrollmentTrendChart({
  data,
}: {
  data: { month: string; label: string; count: number }[];
}) {
  return (
    <Card className="cms-frame border-0 bg-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="cms-display text-base text-[#F8F6F0]">Enrollment trend</CardTitle>
        <p className="text-sm text-[#9A958C]">Last 12 months of student intake</p>
      </CardHeader>
      <CardContent>
        {data.length === 0 || data.every((d) => d.count === 0) ? (
          <Empty height={280} label="No enrollment data yet" />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: -8 }}>
                <defs>
                  <linearGradient id="cmsEnrollGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={GOLD} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F1F1F" vertical={false} opacity={0.5} />
                <XAxis dataKey="label" {...axisProps} />
                <YAxis {...axisProps} allowDecimals={false} />
                <Tooltip content={<TooltipBox />} cursor={{ stroke: GOLD, strokeOpacity: 0.2 }} />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Enrollments"
                  stroke={GOLD}
                  strokeWidth={2.5}
                  fill="url(#cmsEnrollGradient)"
                  dot={{ fill: GOLD, r: 3, strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: GOLD_SOFT, stroke: GOLD, strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ---------------- Fee collection bar ---------------- */

export function FeeCollectionChart({
  data,
}: {
  data: { month: string; label: string; collected: number; pending: number }[];
}) {
  return (
    <Card className="cms-frame border-0 bg-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="cms-display text-base text-[#F8F6F0]">Fee collection</CardTitle>
        <p className="text-sm text-[#9A958C]">Monthly collected vs pending (PKR)</p>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <Empty height={280} label="No fee data" />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F1F1F" vertical={false} opacity={0.5} />
                <XAxis dataKey="label" {...axisProps} />
                <YAxis {...axisProps} />
                <Tooltip
                  content={<TooltipBox />}
                  cursor={{ fill: GOLD, fillOpacity: 0.05 }}
                  formatter={(value: number) => `PKR ${value.toLocaleString()}`}
                />
                <Bar dataKey="collected" name="Collected" fill={EMERALD} radius={[4, 4, 0, 0]} barSize={14} />
                <Bar dataKey="pending" name="Pending" fill={GOLD} radius={[4, 4, 0, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ---------------- Attendance pie ---------------- */

export function AttendancePieChart({
  data,
}: {
  data: { name: string; value: number; color?: string }[];
}) {
  return (
    <Card className="cms-frame border-0 bg-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="cms-display text-base text-[#F8F6F0]">Attendance rate</CardTitle>
        <p className="text-sm text-[#9A958C]">Present vs absent vs late</p>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <Empty height={280} label="No attendance data" />
        ) : (
          <div className="flex h-72 w-full items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={96}
                  paddingAngle={3}
                  stroke="#0A0A0A"
                  strokeWidth={2}
                >
                  {data.map((d, i) => (
                    <Cell key={i} fill={d.color ?? PALETTE[i % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip content={<TooltipBox />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
        {data.length > 0 ? (
          <ul className="mt-3 grid grid-cols-3 gap-3 text-xs">
            {data.map((d, i) => (
              <li key={d.name} className="flex items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-sm"
                  style={{ background: d.color ?? PALETTE[i % PALETTE.length] }}
                  aria-hidden
                />
                <span className="truncate text-[#B5B0A6]">{d.name}</span>
                <span className="ml-auto shrink-0 tabular-nums text-[#F8F6F0]">{d.value}%</span>
              </li>
            ))}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}

/* ---------------- Program distribution ---------------- */

export function ProgramDistributionChart({
  data,
}: {
  data: { program: string; count: number }[];
}) {
  return (
    <Card className="cms-frame border-0 bg-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="cms-display text-base text-[#F8F6F0]">Program distribution</CardTitle>
        <p className="text-sm text-[#9A958C]">Active students by program</p>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <Empty height={280} label="No program data" />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 4, right: 16, bottom: 4, left: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1F1F1F" horizontal={false} opacity={0.5} />
                <XAxis type="number" {...axisProps} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="program"
                  {...axisProps}
                  width={110}
                  tick={{ fontSize: 11, fill: "#9A958C" }}
                />
                <Tooltip content={<TooltipBox />} cursor={{ fill: GOLD, fillOpacity: 0.05 }} />
                <Bar dataKey="count" name="Students" fill={GOLD} radius={[0, 4, 4, 0]} barSize={18}>
                  {data.map((_, i) => (
                    <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ---------------- Applications trend (line) ---------------- */

export function ApplicationsTrendChart({
  data,
}: {
  data: { month: string; label: string; count: number }[];
}) {
  return (
    <Card className="cms-frame border-0 bg-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="cms-display text-base text-[#F8F6F0]">Applications trend</CardTitle>
        <p className="text-sm text-[#9A958C]">Monthly submissions over the past year</p>
      </CardHeader>
      <CardContent>
        {data.length === 0 || data.every((d) => d.count === 0) ? (
          <Empty height={280} label="No applications yet" />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: -8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F1F1F" vertical={false} opacity={0.5} />
                <XAxis dataKey="label" {...axisProps} />
                <YAxis {...axisProps} allowDecimals={false} />
                <Tooltip content={<TooltipBox />} />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Applications"
                  stroke={GOLD}
                  strokeWidth={2.5}
                  dot={{ fill: GOLD, strokeWidth: 0, r: 3 }}
                  activeDot={{ r: 5, fill: GOLD_SOFT, stroke: GOLD, strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ---------------- Faculty workload radar ---------------- */

export function WorkloadRadarChart({
  data,
}: {
  data: { subject: string; value: number }[];
}) {
  return (
    <Card className="cms-frame border-0 bg-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="cms-display text-base text-[#F8F6F0]">Faculty workload</CardTitle>
        <p className="text-sm text-[#9A958C]">Hours per department</p>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <Empty height={280} label="No workload data" />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data}>
                <PolarGrid stroke="#1F1F1F" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#9A958C" }} />
                <Radar
                  name="Hours"
                  dataKey="value"
                  stroke={GOLD}
                  fill={GOLD}
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
                <Tooltip content={<TooltipBox />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ---------------- Revenue stacked area (last 12 months) ---------------- */

export function RevenueStackedAreaChart({
  data,
}: {
  data: { month: string; label: string; collected: number; pending: number }[];
}) {
  const allZero = data.every((d) => d.collected === 0 && d.pending === 0);
  return (
    <Card className="cms-frame border-0 bg-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="cms-display text-base text-[#F8F6F0]">Revenue trend</CardTitle>
        <p className="text-sm text-[#9A958C]">Collected vs outstanding · last 12 months (PKR)</p>
      </CardHeader>
      <CardContent>
        {allZero ? (
          <Empty height={280} label="No revenue data yet" />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: -8 }}>
                <defs>
                  <linearGradient id="cmsRevGold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={GOLD} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cmsRevPine" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={EMERALD} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={EMERALD} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F1F1F" vertical={false} opacity={0.5} />
                <XAxis dataKey="label" {...axisProps} />
                <YAxis {...axisProps} tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} />
                <Tooltip
                  content={<TooltipBox />}
                  cursor={{ stroke: GOLD, strokeOpacity: 0.2 }}
                  formatter={(value: number, name: string) => [`${name}: PKR ${value.toLocaleString()}`, ""]}
                />
                <Area
                  type="monotone"
                  dataKey="pending"
                  name="Outstanding"
                  stroke={EMERALD}
                  strokeWidth={1.5}
                  fill="url(#cmsRevPine)"
                  stackId="1"
                  dot={false}
                  activeDot={{ r: 4, fill: "#5DA896", stroke: EMERALD, strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="collected"
                  name="Collected"
                  stroke={GOLD}
                  strokeWidth={2.5}
                  fill="url(#cmsRevGold)"
                  stackId="1"
                  dot={{ fill: GOLD, r: 2, strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: GOLD_SOFT, stroke: GOLD, strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
        {!allZero ? (
          <ul className="mt-3 flex items-center gap-4 text-xs">
            <li className="flex items-center gap-2">
              <span className="size-2.5 rounded-sm" style={{ background: GOLD }} aria-hidden />
              <span className="text-[#B5B0A6]">Collected</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="size-2.5 rounded-sm" style={{ background: EMERALD }} aria-hidden />
              <span className="text-[#B5B0A6]">Outstanding</span>
            </li>
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}

/* ---------------- Program enrollment donut ---------------- */

export function ProgramEnrollmentDonut({
  data,
}: {
  data: { program: string; count: number }[];
}) {
  // Coerce potential BigInt values from Prisma raw queries to plain numbers
  // (Prisma's underlying SQLite type mapping returns BigInt for COUNT(*)).
  const norm = data.map((d) => ({ program: d.program, count: Number(d.count) }));
  const total = norm.reduce((acc, d) => acc + d.count, 0);
  const allZero = total === 0;
  return (
    <Card className="cms-frame border-0 bg-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="cms-display text-base text-[#F8F6F0]">Program-wise enrollment</CardTitle>
        <p className="text-sm text-[#9A958C]">Active students by programme</p>
      </CardHeader>
      <CardContent>
        {allZero ? (
          <Empty height={280} label="No enrollment data" />
        ) : (
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative h-56 w-full max-w-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={norm}
                    dataKey="count"
                    nameKey="program"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={96}
                    paddingAngle={2}
                    stroke="#0A0A0A"
                    strokeWidth={2}
                  >
                    {norm.map((_, i) => (
                      <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<TooltipBox />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="cms-display-tight text-2xl text-[#F8F6F0] tabular-nums">{total}</span>
                <span className="cms-mono text-[9px]">Total</span>
              </div>
            </div>
            <ul className="flex-1 space-y-1.5 text-xs">
              {norm.map((d, i) => (
                <li key={d.program} className="flex items-center gap-2">
                  <span
                    className="size-2.5 shrink-0 rounded-sm"
                    style={{ background: PALETTE[i % PALETTE.length] }}
                    aria-hidden
                  />
                  <span className="truncate text-[#B5B0A6]">{d.program}</span>
                  <span className="ml-auto shrink-0 tabular-nums text-[#F8F6F0]">{d.count}</span>
                  <span className="w-10 shrink-0 text-right tabular-nums text-[#6E6A63]">
                    {total > 0 ? Math.round((d.count / total) * 100) : 0}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ---------------- Attendance heatmap (last 30 days × programs) ---------------- */

export function AttendanceHeatmap({
  data,
  programs,
}: {
  /** data[day][programIndex] = 0..100 attendance percentage */
  data: number[][];
  programs: string[];
}) {
  const days = data.length;
  if (days === 0 || programs.length === 0) {
    return (
      <Card className="cms-frame border-0 bg-transparent">
        <CardHeader className="pb-2">
          <CardTitle className="cms-display text-base text-[#F8F6F0]">Attendance heatmap</CardTitle>
          <p className="text-sm text-[#9A958C]">Daily attendance rate by programme</p>
        </CardHeader>
        <CardContent>
          <Empty height={200} label="No attendance data" />
        </CardContent>
      </Card>
    );
  }

  const colorFor = (pct: number) => {
    if (pct >= 90) return "#2E7D6B";
    if (pct >= 75) return "#5DA896";
    if (pct >= 60) return "#C98A1F";
    if (pct >= 40) return "#E8B965";
    return "#B33030";
  };

  return (
    <Card className="cms-frame border-0 bg-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="cms-display text-base text-[#F8F6F0]">Attendance heatmap</CardTitle>
        <p className="text-sm text-[#9A958C]">Last 30 days × programme · % present</p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className="min-w-[520px]">
            {/* Column headers */}
            <div className="flex gap-0.5 pl-[110px]">
              {data.map((_, dayIdx) => (
                <div
                  key={dayIdx}
                  className="flex-1 text-center font-mono text-[8px] text-[#6E6A63]"
                >
                  {dayIdx % 5 === 0 ? dayIdx + 1 : ""}
                </div>
              ))}
            </div>
            {/* Rows */}
            {programs.map((prog, pi) => (
              <div key={prog} className="flex items-center gap-0.5 py-0.5">
                <div className="w-[108px] truncate text-[11px] text-[#9A958C]">{prog}</div>
                <div className="flex flex-1 gap-0.5">
                  {data.map((_, dayIdx) => {
                    const pct = data[dayIdx]?.[pi] ?? 0;
                    return (
                      <div
                        key={dayIdx}
                        className="h-5 flex-1 rounded-sm transition-all hover:ring-1 hover:ring-[#B8941F]"
                        style={{
                          background: pct === 0 ? "rgba(255,255,255,0.02)" : colorFor(pct),
                          opacity: pct === 0 ? 0.3 : 0.85,
                        }}
                        title={`${prog} · Day ${dayIdx + 1} · ${pct}%`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
            {/* Legend */}
            <div className="mt-3 flex items-center gap-3 pl-[110px] text-[9px] text-[#6E6A63]">
              <span>0%</span>
              <div className="flex gap-0.5">
                {[20, 40, 60, 75, 90].map((t) => (
                  <span key={t} className="h-2 w-6 rounded-sm" style={{ background: colorFor(t) }} />
                ))}
              </div>
              <span>100%</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ---------------- Target gauge (actual vs target) ---------------- */

export function TargetGauge({
  actual,
  target,
  label,
  unit = "",
}: {
  actual: number;
  target: number;
  label: string;
  unit?: string;
}) {
  const pct = target > 0 ? Math.min((actual / target) * 100, 100) : 0;
  const overTarget = actual >= target;
  return (
    <Card className="cms-frame border-0 bg-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="cms-display text-base text-[#F8F6F0]">Collection vs target</CardTitle>
        <p className="text-sm text-[#9A958C]">{label}</p>
      </CardHeader>
      <CardContent>
        <div className="relative h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              innerRadius="68%"
              outerRadius="100%"
              data={[
                { name: "actual", value: pct, fill: overTarget ? EMERALD : GOLD },
              ]}
              startAngle={90}
              endAngle={-270}
            >
              <PolarGrid stroke="#1F1F1F" radialLines={false} />
              <RadialBar
                dataKey="value"
                background={{ fill: "#141414" }}
                cornerRadius={10}
                fill={overTarget ? EMERALD : GOLD}
              />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="cms-display-tight text-2xl text-[#F8F6F0] tabular-nums">
              {Math.round(pct)}%
            </span>
            <span className="cms-mono text-[9px] text-[#9A958C]">
              of {target.toLocaleString()}
              {unit}
            </span>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="text-[#9A958C]">
            Actual: <span className="tabular-nums text-[#F8F6F0]">{actual.toLocaleString()}{unit}</span>
          </span>
          <span
            className={
              overTarget
                ? "tabular-nums font-medium text-[#7BC4B0]"
                : "tabular-nums font-medium text-[#E8B965]"
            }
          >
            {overTarget ? "On target" : `${(target - actual).toLocaleString()}${unit} to go`}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function Empty({ height, label }: { height: number; label: string }) {
  return (
    <div
      className="flex items-center justify-center text-sm text-[#6E6A63]"
      style={{ height }}
    >
      {label}
    </div>
  );
}
