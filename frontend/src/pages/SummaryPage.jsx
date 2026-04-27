import { useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from "recharts";
import { BookOpen, Scale, CheckCircle2, Circle, TrendingUp, Filter } from "lucide-react";
import { useSubjects } from "../hooks/useSyllabus";
import { useStudyStore } from "../store/studyStore";
import SubjectDonut from "../components/study/SubjectDonut";
import CommandPalette from "../components/study/CommandPalette";
import PageWrapper from "../components/PageWrapper";

// ─── Icon map matching importSyllabus.js ─────────────────────────────────────
const ICONS = {
  scale: Scale,
  gavel: Scale,
  briefcase: BookOpen,
  book: BookOpen,
  building: BookOpen,
  landmark: Scale,
};

// ─── Summary bar chart tooltip ────────────────────────────────────────────────
function SummaryTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const done = payload.find((p) => p.dataKey === "completed")?.value ?? 0;
  const left = payload.find((p) => p.dataKey === "pending")?.value ?? 0;
  return (
    <div
      className="rounded-xl px-4 py-3 text-xs font-mono shadow-2xl border border-gold-400/20"
      style={{ background: "rgba(10,22,40,0.97)" }}
    >
      <p className="text-gold-400 font-bold mb-2">{label}</p>
      <p className="text-emerald-400">✓ Done: {done}</p>
      <p className="text-cream/40">◦ Left: {left}</p>
    </div>
  );
}

export default function SummaryPage() {
  const navigate = useNavigate();
  const { data: subjects = [], isLoading, error } = useSubjects();
  const { subjectFilter, toggleSubjectFilter, clearSubjectFilter, openSearch } =
    useStudyStore();

  // Filter logic
  const displayed = useMemo(
    () =>
      subjectFilter.length === 0
        ? subjects
        : subjects.filter((s) => subjectFilter.includes(s.slug)),
    [subjects, subjectFilter],
  );

  // Aggregate totals (always across all subjects, not filtered)
  const totals = useMemo(
    () =>
      subjects.reduce(
        (acc, s) => ({
          total: acc.total + s.total,
          completed: acc.completed + s.completed,
        }),
        { total: 0, completed: 0 },
      ),
    [subjects],
  );
  const overallPct =
    totals.total > 0 ? Math.round((totals.completed / totals.total) * 100) : 0;

  // Bar chart data
  const barData = subjects.map((s) => ({
    name: s.name.replace(" Law", ""),
    completed: s.completed,
    pending: s.pending,
    color: s.color,
    slug: s.slug,
  }));

  if (error) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center">
        <p className="text-red-400 font-mono">
          Failed to load subjects. Is the server running?
        </p>
      </div>
    );
  }

  return (
    <div bgClassName="bg-navy-950">
      <CommandPalette />

      {/* ── Hero stats ── */}
      <section className="py-16 md:py-20 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Page title */}
          <motion.div
            className="flex items-center gap-3 mb-3"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="h-px w-8 bg-gold-400/40" />
            <span className="text-gold-400/60 font-mono text-xs uppercase tracking-[0.3em]">
              Syllabus Progress
            </span>
          </motion.div>

          <motion.h1
            className="font-display text-4xl md:text-6xl text-cream font-bold mb-2"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
          >
            The <span className="text-gold-400">Full Picture</span>
          </motion.h1>

          <motion.p
            className="text-cream/40 font-serif italic mb-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
          >
            {isLoading
              ? "Loading…"
              : `${totals.completed.toLocaleString()} of ${totals.total.toLocaleString()} topics studied`}
          </motion.p>

          {/* Overall progress bar */}
          <motion.div
            className="mb-10"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-cream/50 font-mono text-xs uppercase tracking-wider">
                Overall completion
              </span>
              <span className="text-gold-400 font-mono font-bold text-sm">
                {overallPct}%
              </span>
            </div>
            <div
              className="h-2 rounded-full overflow-hidden"
              style={{ background: "rgba(255,255,255,0.05)" }}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ background: "linear-gradient(90deg, #C9A84C, #D4AF37)" }}
                initial={{ width: 0 }}
                animate={{ width: `${overallPct}%` }}
                transition={{ duration: 1.4, ease: "easeOut", delay: 0.3 }}
              />
            </div>
            <div className="flex justify-between mt-1.5 text-cream/20 font-mono text-[10px]">
              <span>{totals.completed} done</span>
              <span>{totals.total - totals.completed} remaining</span>
            </div>
          </motion.div>

          {/* Stat pills */}
          <motion.div
            className="flex flex-wrap gap-3 mb-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
          >
            <StatPill
              icon={CheckCircle2}
              label="Completed"
              value={totals.completed}
              color="#34D399"
            />
            <StatPill
              icon={Circle}
              label="Pending"
              value={totals.total - totals.completed}
              color="rgba(255,255,255,0.2)"
            />
            <StatPill
              icon={TrendingUp}
              label="Progress"
              value={`${overallPct}%`}
              color="#C9A84C"
            />
          </motion.div>

          {/* ── Search + filter row ── */}
          <motion.div
            className="flex flex-wrap items-center gap-3 mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {/* Search button → opens command palette */}
            <button
              onClick={openSearch}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gold-400/20 text-cream/40 hover:text-cream/70 hover:border-gold-400/40 transition-all font-mono text-sm glass-card"
            >
              <Scale className="w-4 h-4" />
              Search topics…
              <kbd className="ml-1 text-cream/20 text-xs border border-cream/10 rounded px-1">
                ⌘K
              </kbd>
            </button>

            {/* Subject filter chips */}
            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-3.5 h-3.5 text-cream/20" />
              {subjects.map((s) => {
                const active = subjectFilter.includes(s.slug);
                return (
                  <button
                    key={s.slug}
                    onClick={() => toggleSubjectFilter(s.slug)}
                    className="px-3 py-1.5 rounded-full font-mono text-xs transition-all"
                    style={{
                      background: active ? `${s.color}22` : "rgba(255,255,255,0.04)",
                      border: `1px solid ${active ? s.color + "55" : "rgba(255,255,255,0.08)"}`,
                      color: active ? s.color : "rgba(255,255,255,0.35)",
                    }}
                  >
                    {s.name.replace(" Law", "")}
                    {active && " ✕"}
                  </button>
                );
              })}
              {subjectFilter.length > 0 && (
                <button
                  onClick={clearSubjectFilter}
                  className="text-cream/20 hover:text-cream/50 font-mono text-xs transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>
          </motion.div>

          {/* ── Subject cards grid ── */}
          {isLoading ? (
            <SkeletonGrid />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayed.map((subject, i) => (
                <SubjectCard
                  key={subject.slug}
                  subject={subject}
                  index={i}
                  onClick={() => navigate(`/study/${subject.slug}`)}
                />
              ))}
            </div>
          )}

          {/* ── Comparison bar chart ── */}
          {!isLoading && subjects.length > 0 && (
            <motion.div
              className="mt-12 rounded-2xl p-6 md:p-8"
              style={{
                background:
                  "linear-gradient(160deg, rgba(15,32,64,0.7) 0%, rgba(6,14,26,0.9) 100%)",
                border: "1px solid rgba(201,168,76,0.12)",
              }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center gap-2 mb-1">
                <Scale className="w-4 h-4 text-gold-400/60" />
                <p className="text-gold-400/60 font-mono text-xs uppercase tracking-widest">
                  Subject Comparison
                </p>
              </div>
              <p className="text-cream/30 font-serif text-sm italic mb-6">
                Topics completed vs pending per subject
              </p>

              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={barData}
                  margin={{ top: 4, right: 12, bottom: 4, left: 0 }}
                  barCategoryGap="30%"
                >
                  <XAxis
                    dataKey="name"
                    tick={{
                      fill: "rgba(245,240,232,0.4)",
                      fontSize: 11,
                      fontFamily: "monospace",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis hide />
                  <Tooltip
                    content={<SummaryTooltip />}
                    cursor={{ fill: "rgba(201,168,76,0.04)" }}
                  />
                  <Bar
                    dataKey="completed"
                    stackId="a"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive
                    animationDuration={900}
                  >
                    {barData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} fillOpacity={0.85} />
                    ))}
                  </Bar>
                  <Bar
                    dataKey="pending"
                    stackId="a"
                    fill="rgba(255,255,255,0.06)"
                    radius={[0, 0, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>

              {/* Legend */}
              <div className="flex items-center gap-6 mt-4 justify-center">
                <LegendItem color="#C9A84C" label="Completed" />
                <LegendItem color="rgba(255,255,255,0.1)" label="Pending" />
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SubjectCard({ subject, index, onClick }) {
  return (
    <motion.button
      onClick={onClick}
      className="text-left rounded-2xl relative overflow-hidden group transition-all duration-300"
      style={{
        background:
          "linear-gradient(160deg, rgba(15,32,64,0.75) 0%, rgba(6,14,26,0.95) 100%)",
        border: `1px solid ${subject.color}22`,
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 + index * 0.07 }}
      whileHover={{ scale: 1.02, borderColor: `${subject.color}55` }}
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{
          background: `linear-gradient(90deg, ${subject.color}, ${subject.color}00)`,
        }}
      />

      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 60% 50% at 50% 0%, ${subject.color}10 0%, transparent 70%)`,
        }}
      />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-cream font-display text-base font-bold leading-tight">
              {subject.name}
            </p>
            <p
              className="font-mono text-xs mt-0.5"
              style={{ color: `${subject.color}99` }}
            >
              {subject.total} topics
            </p>
          </div>
          <span
            className="font-mono text-xs px-2 py-1 rounded-full"
            style={{
              background: `${subject.color}18`,
              color: subject.color,
              border: `1px solid ${subject.color}30`,
            }}
          >
            {subject.percent}%
          </span>
        </div>

        {/* Donut */}
        <SubjectDonut subject={subject} size={120} />

        {/* Progress bar */}
        <div className="mt-4">
          <div
            className="h-1 rounded-full overflow-hidden"
            style={{ background: "rgba(255,255,255,0.05)" }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{ background: subject.color }}
              initial={{ width: 0 }}
              animate={{ width: `${subject.percent}%` }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 + index * 0.07 }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-[10px] font-mono">
            <span style={{ color: `${subject.color}80` }}>{subject.completed} done</span>
            <span className="text-cream/20">{subject.pending} left</span>
          </div>
        </div>

        {/* CTA */}
        <div
          className="mt-4 flex items-center gap-1.5 text-xs font-mono transition-colors"
          style={{ color: `${subject.color}60` }}
        >
          <span className="group-hover:text-gold-400 transition-colors">Study now</span>
          <span className="group-hover:translate-x-1 transition-transform">→</span>
        </div>
      </div>
    </motion.button>
  );
}

function StatPill({ icon: Icon, label, value, color }) {
  return (
    <div
      className="flex items-center gap-2 px-4 py-2 rounded-full"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <Icon className="w-3.5 h-3.5" style={{ color }} />
      <span className="text-cream/30 font-mono text-xs">{label}:</span>
      <span className="font-mono text-xs font-bold" style={{ color }}>
        {typeof value === "number" ? value.toLocaleString() : value}
      </span>
    </div>
  );
}

function LegendItem({ color, label }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-3 h-3 rounded-sm" style={{ background: color }} />
      <span className="text-cream/30 font-mono text-xs">{label}</span>
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-64 rounded-2xl animate-pulse"
          style={{ background: "rgba(255,255,255,0.04)" }}
        />
      ))}
    </div>
  );
}
