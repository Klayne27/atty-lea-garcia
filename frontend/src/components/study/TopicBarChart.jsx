import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from "recharts";

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  const completed = payload.find((p) => p.dataKey === "completed")?.value ?? 0;
  const pending = payload.find((p) => p.dataKey === "pending")?.value ?? 0;
  const total = completed + pending;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div
      className="rounded-xl px-4 py-3 text-xs font-mono shadow-2xl border border-gold-400/20"
      style={{ background: "rgba(10,22,40,0.97)" }}
    >
      <p className="text-gold-400 font-bold mb-2 text-sm truncate max-w-[220px]">
        {label}
      </p>
      <div className="space-y-1">
        <p className="text-emerald-400">✓ Done: {completed}</p>
        <p className="text-cream/40">◦ Left: {pending}</p>
        <div className="h-px bg-gold-400/10 my-1.5" />
        <p className="text-cream/60">{pct}% complete</p>
      </div>
    </div>
  );
}

// ─── Custom Y-axis tick ───────────────────────────────────────────────────────
function SectionTick({ x, y, payload, color }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={-6}
        y={0}
        dy={4}
        textAnchor="end"
        fill={color ?? "#C9A84C"}
        fontSize={11}
        fontFamily="monospace"
        fontWeight="600"
      >
        {payload.value}
      </text>
    </g>
  );
}

/**
 * TopicBarChart
 *
 * @param {Array} data — from getSectionStats(): [{ label, title, completed, pending, total }]
 * @param {string} color — subject color for the completed bar
 */
export default function TopicBarChart({ data, color = "#C9A84C" }) {
  if (!data?.length) return null;

  // Dynamic height: 38px per bar, min 260
  const chartHeight = Math.max(260, data.length * 42);

  return (
    <ResponsiveContainer width="100%" height={chartHeight}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 28, bottom: 4, left: 28 }}
        barCategoryGap="28%"
      >
        <XAxis type="number" hide domain={[0, "auto"]} />
        <YAxis
          type="category"
          dataKey="label"
          width={32}
          tick={<SectionTick color={color} />}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(201,168,76,0.04)" }} />

        {/* Completed — filled with subject color */}
        <Bar
          dataKey="completed"
          stackId="a"
          radius={[3, 0, 0, 3]}
          isAnimationActive
          animationBegin={300}
          animationDuration={900}
          animationEasing="ease-out"
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={color} fillOpacity={0.85} />
          ))}
        </Bar>

        {/* Pending — subtle ghost bar */}
        <Bar
          dataKey="pending"
          stackId="a"
          radius={[0, 3, 3, 0]}
          fill="rgba(255,255,255,0.06)"
          isAnimationActive
          animationBegin={300}
          animationDuration={900}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
