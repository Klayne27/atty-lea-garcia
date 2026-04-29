import React, { useId } from "react";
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

const ICONS = {
  scale: Scale,
  gavel: Scale,
  briefcase: BookOpen,
  book: BookOpen,
  building: BookOpen,
  landmark: Scale,
};

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

// ─── Custom Tooltip ────────────────────────────────────────────────────────────
function SummaryTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const done = payload.find((p) => p.dataKey === "completed")?.value ?? 0;
  const left = payload.find((p) => p.dataKey === "pending")?.value ?? 0;

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #0a1628 0%, #060e1a 100%)",
        border: "1px solid rgba(201,168,76,0.25)",
        borderRadius: "12px",
        padding: "12px 16px",
        fontFamily: "monospace",
        fontSize: "11px",
        boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
      }}
    >
      <p style={{ color: "#C9A84C", fontWeight: 700, marginBottom: 8 }}>{label}</p>
      <p style={{ color: "#34d399", marginBottom: 2 }}>✓ Done: {done}</p>
      <p style={{ color: "rgba(245,240,232,0.35)" }}>◦ Left: {left}</p>
    </div>
  );
}

function Backdrop() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {" "}
      {/* Subtle Noise/Grain Texture */}
      <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
      {/* Structural Grid */}
      <div
        className="absolute inset-0 opacity-[0.1]"
        style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(201,168,76,0.15) 1px, transparent 0)`,
          backgroundSize: "40px 40px",
        }}
      />
      {/* Large Watermark Text - "TOP SECRET / ARCHIVE" vibe */}
      <div className="absolute top-20 -right-20 rotate-12 select-none">
        <span className="text-[15vw] font-black text-gold-400/[0.02] leading-none uppercase">
          Syllabus
        </span>
      </div>
      <div className="absolute bottom-20 -left-20 -rotate-12 select-none">
        <span className="text-[15vw] font-black text-gold-400/[0.02] leading-none uppercase">
          Evidence
        </span>
      </div>
      {/* Ambient Light Pools */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-gold-400/5 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-navy-400/10 blur-[100px]" />
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function SummaryPage() {
  const navigate = useNavigate();
  const { data: subjects = [], isLoading, error } = useSubjects();
  const { subjectFilter, toggleSubjectFilter, clearSubjectFilter, openSearch } =
    useStudyStore();

  const displayed = useMemo(() => {
    if (!subjectFilter.length) return subjects;
    return subjects.filter((s) => subjectFilter.includes(s.slug));
  }, [subjects, subjectFilter]);

  const totals = useMemo(() => {
    return subjects.reduce(
      (acc, s) => ({
        total: acc.total + s.total,
        completed: acc.completed + s.completed,
      }),
      { total: 0, completed: 0 },
    );
  }, [subjects]);

  const overallPct =
    totals.total > 0 ? Math.round((totals.completed / totals.total) * 100) : 0;
  const overAllPctWithDecimal =
    totals.total > 0 ? ((totals.completed / totals.total) * 100).toFixed(2) : 0;

  const barData = subjects.map((s) => ({
    name: s.name.replace(" Law", ""),
    completed: s.completed,
    pending: Math.max(0, s.total - s.completed),
    color: s.color,
    slug: s.slug,
  }));

  if (error) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center">
        <p className="text-red-400 font-mono bg-red-400/10 px-4 py-2 rounded-lg">
          Failed to load subjects. Is the server running?
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#060e1a] text-cream selection:bg-gold-400/30">
      <Backdrop />
      <CommandPalette />
      <section className="py-16 md:py-20 px-6 max-w-7xl mx-auto">
        <motion.div variants={staggerContainer} initial="hidden" animate="show">
          {/* ── HEADER ──────────────────────────────────────────────────────────── */}
          <motion.div variants={fadeUp} className="relative mb-14">
            {/* decorative ruled lines */}
            {/* <svg
              className="absolute -left-6 top-0 opacity-20 pointer-events-none"
              width="3"
              height="120"
              viewBox="0 0 3 120"
            >
              <line
                x1="1.5"
                y1="0"
                x2="1.5"
                y2="120"
                stroke="#C9A84C"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
            </svg> */}

            <div className="flex items-center gap-3 mb-4">
              <div className="relative">
                <div className="h-px w-10 bg-gradient-to-r from-transparent to-gold-400/60" />
              </div>
              <span className="text-gold-400/50 font-mono text-[10px] uppercase tracking-[0.35em]">
                Syllabus Progress
              </span>
              <div className="h-px flex-1 bg-gradient-to-r from-gold-400/20 to-transparent" />
            </div>

            <h1 className="font-display text-5xl md:text-7xl text-cream font-black leading-[0.9] tracking-tight mb-3">
              The{" "}
              <span className="relative inline-block" style={{ color: "#C9A84C" }}>
                Codex
                {/* underline slash */}
                <svg
                  className="absolute -bottom-1 left-0 w-full"
                  height="6"
                  viewBox="0 0 200 6"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,5 Q50,1 100,4 Q150,6 200,2"
                    stroke="#C9A84C"
                    strokeWidth="1.5"
                    fill="none"
                    strokeOpacity="0.5"
                  />
                </svg>
              </span>
            </h1>

            <p className="text-cream/35 font-mono text-xs italic mt-4">
              {isLoading
                ? "Loading your progress…"
                : `${totals.completed.toLocaleString()} of ${totals.total.toLocaleString()} topics studied`}
            </p>
          </motion.div>

          {/* ── OVERALL PROGRESS — styled as a "case file" meter ─────────────── */}
          <motion.div variants={fadeUp} className="mb-10 relative">
            {/* Clipped container label tab */}
            <div
              className="inline-flex items-center gap-2 px-4 py-1 mb-3"
              style={{
                background: "rgba(201,168,76,0.08)",
                border: "1px solid rgba(201,168,76,0.2)",
                clipPath:
                  "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%)",
                paddingRight: "20px",
              }}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-gold-400 opacity-70" />
              <span className="text-gold-400/60 font-mono text-[10px] uppercase tracking-[0.25em]">
                Overall completion
              </span>
              <span className="text-gold-400 font-mono font-bold text-xs ml-4">
                {overAllPctWithDecimal}%
              </span>
            </div>

            {/* Track */}
            <div
              className="relative h-3 rounded-sm overflow-hidden bg-white/5"
              style={{ borderRadius: 2 }}
            >
              {/* tick marks */}
              {[25, 50, 75].map((tick) => (
                <div
                  key={tick}
                  className="absolute top-0 bottom-0 w-px bg-white/10"
                  style={{ left: `${tick}%` }}
                />
              ))}
              <motion.div
                className="h-full"
                style={{
                  background:
                    "linear-gradient(90deg, #8B6914 0%, #C9A84C 60%, #E8C96A 100%)",
                  borderRadius: 2,
                }}
                initial={{ width: 0 }}
                animate={{ width: `${overallPct}%` }}
                transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
              />
              {/* leading edge pulse */}
              <motion.div
                className="absolute top-0 bottom-0 w-4"
                style={{
                  background: "linear-gradient(90deg, transparent, rgba(201,168,76,0.4))",
                  borderRadius: 2,
                }}
                initial={{ left: "0%" }}
                animate={{ left: `calc(${overallPct}% - 16px)` }}
                transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
              />
            </div>

            <div className="flex justify-between mt-2 text-cream/20 font-mono text-[9px] tracking-wider uppercase">
              <span>{totals.completed.toLocaleString()} done</span>
              <span>{(totals.total - totals.completed).toLocaleString()} remaining</span>
            </div>
          </motion.div>

          {/* ── STAT PILLS — styled as angled "exhibit" tags ─────────────────── */}
          <motion.div variants={fadeUp} className="flex flex-wrap gap-3 mb-12">
            <StatPill
              icon={CheckCircle2}
              label="Completed"
              value={totals.completed}
              color="#34d399"
            />
            <StatPill
              icon={Circle}
              label="Pending"
              value={totals.total - totals.completed}
              color="rgba(245,240,232,0.35)"
            />
            <StatPill
              icon={TrendingUp}
              label="Progress"
              value={`${overAllPctWithDecimal}%`}
              color="#C9A84C"
            />
          </motion.div>

          {/* ── SEARCH & FILTER BAR ──────────────────────────────────────────── */}
          <motion.div variants={fadeUp} className="mb-10">
            {/* Section label */}
            <div className="flex items-center gap-3 mb-4">
              <Filter className="w-3 h-3 text-cream/20" />
              <span className="text-cream/20 font-mono text-[9px] uppercase tracking-[0.3em]">
                Filter subjects
              </span>
              <div className="h-px flex-1 bg-white/5" />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Search button — uses the notched tab aesthetic */}
              <button
                onClick={openSearch}
                className="group flex items-center gap-2 font-mono text-xs text-cream/40 hover:text-cream/70 transition-colors"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  clipPath:
                    "polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%)",
                  padding: "8px 28px 8px 14px",
                }}
              >
                <Scale className="w-3.5 h-3.5" />
                Search topics…
                <kbd
                  className="text-cream/20 text-[10px] border border-cream/10 px-1 py-0.5"
                  style={{ borderRadius: 3 }}
                >
                  ⌘K
                </kbd>
              </button>

              {/* Subject filter chips — angled badge style */}
              {subjects.map((s) => {
                const active = subjectFilter.includes(s.slug);
                return (
                  <button
                    key={s.slug}
                    onClick={() => toggleSubjectFilter(s.slug)}
                    className="relative font-mono text-[10px] uppercase tracking-wider transition-all duration-200"
                    style={{
                      padding: "6px 14px 6px 10px",
                      clipPath: "polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%)",
                      background: active ? `${s.color}18` : "rgba(255,255,255,0.04)",
                      border: `1px solid ${active ? s.color + "55" : "rgba(255,255,255,0.08)"}`,
                      color: active ? s.color : "rgba(245,240,232,0.35)",
                    }}
                  >
                    {s.name.replace(" Law", "")}
                    {active && <span className="ml-1.5 opacity-60">✕</span>}
                  </button>
                );
              })}

              {subjectFilter.length > 0 && (
                <button
                  onClick={clearSubjectFilter}
                  className="text-cream/20 hover:text-cream/50 font-mono text-[10px] tracking-widest uppercase transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* ── SUBJECT GRID ─────────────────────────────────────────────────── */}
        {isLoading ? (
          <SkeletonGrid />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {displayed.map((subject) => (
              <SubjectCard
                key={subject.slug}
                subject={subject}
                onClick={() => navigate(`/study/${subject.slug}`)}
              />
            ))}
          </motion.div>
        )}

        {/* ── COMPARISON CHART — styled as an evidence exhibit ─────────────── */}
        {!isLoading && subjects.length > 0 && (
          <motion.div
            className="mt-14 relative"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Outer border — uses the same polygon/tab shape language */}
            <div
              className="relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg, #0f2040 0%, #060e1a 100%)",
                border: "1px solid rgba(201,168,76,0.12)",
                clipPath:
                  "polygon(0 0, calc(100% - 32px) 0, 100% 32px, 100% 100%, 32px 100%, 0 calc(100% - 32px))",
              }}
            >
              {/* Corner accent top-right */}
              <svg
                className="absolute top-0 right-0 pointer-events-none"
                width="48"
                height="48"
                viewBox="0 0 48 48"
              >
                <path
                  d="M0,0 L48,0 L48,48"
                  fill="none"
                  stroke="rgba(201,168,76,0.25)"
                  strokeWidth="1"
                />
              </svg>
              {/* Corner accent bottom-left */}
              <svg
                className="absolute bottom-0 left-0 pointer-events-none"
                width="48"
                height="48"
                viewBox="0 0 48 48"
              >
                <path
                  d="M48,48 L0,48 L0,0"
                  fill="none"
                  stroke="rgba(201,168,76,0.12)"
                  strokeWidth="1"
                />
              </svg>

              {/* Subtle ambient glow */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse at 10% 0%, rgba(201,168,76,0.06) 0%, transparent 50%)",
                }}
              />

              <div className="p-6 md:p-10 relative">
                {/* Header block */}
                <div className="flex items-start justify-between mb-8">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className="w-5 h-5 flex items-center justify-center"
                        style={{
                          background: "rgba(201,168,76,0.1)",
                          border: "1px solid rgba(201,168,76,0.25)",
                          clipPath:
                            "polygon(0 0, 80% 0, 100% 20%, 100% 100%, 20% 100%, 0 80%)",
                        }}
                      >
                        <Scale className="w-3 h-3 text-gold-400" />
                      </div>
                      <p className="text-gold-400/60 font-mono text-[10px] uppercase tracking-[0.3em]">
                        Subject Comparison
                      </p>
                    </div>
                    <p className="text-cream/25 font-serif text-sm italic">
                      Topics completed vs pending per subject
                    </p>
                  </div>

                  {/* Legend — styled as exhibit labels */}
                  <div className="flex items-center gap-4">
                    <ExhibitLegend color="#C9A84C" label="Done" />
                    <ExhibitLegend color="rgba(255,255,255,0.1)" label="Left" />
                  </div>
                </div>

                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={barData}
                    margin={{ top: 4, right: 12, bottom: 4, left: 0 }}
                    barCategoryGap="35%"
                  >
                    <XAxis
                      dataKey="name"
                      tick={{
                        fill: "rgba(245,240,232,0.3)",
                        fontSize: 10,
                        fontFamily: "monospace",
                        letterSpacing: "0.05em",
                      }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis hide />
                    <Tooltip
                      content={<SummaryTooltip />}
                      cursor={{ fill: "rgba(201,168,76,0.03)" }}
                    />
                    <Bar
                      dataKey="completed"
                      stackId="a"
                      radius={[3, 3, 0, 0]}
                      isAnimationActive
                      animationDuration={900}
                    >
                      {barData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} fillOpacity={0.9} />
                      ))}
                    </Bar>
                    <Bar
                      dataKey="pending"
                      stackId="a"
                      fill="rgba(255,255,255,0.05)"
                      radius={[0, 0, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>

                {/* Bottom rule */}
                <div className="mt-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-gradient-to-r from-gold-400/20 to-transparent" />
                  <span className="text-cream/10 font-mono text-[9px] uppercase tracking-[0.3em]">
                    exhibit A
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-l from-gold-400/20 to-transparent" />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </section>
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function SubjectCard({ subject, onClick }) {
  const clipId = useId();

  return (
    <motion.div
      variants={fadeUp}
      style={{ perspective: "1200px" }}
      className="relative group cursor-pointer"
    >
      <svg width="0" height="0" className="absolute">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path
              d="
              M 0,0.06 
              C 0,0.02 0.02,0 0.05,0 
              L 0.22,0 
              C 0.25,0 0.27,0.01 0.29,0.03 
              L 0.34,0.07 
              C 0.36,0.09 0.38,0.1 0.41,0.1 
              L 0.95,0.1 
              C 0.98,0.1 1,0.12 1,0.15 
              L 1,0.95 
              C 1,0.98 0.98,1 0.95,1 
              L 0.05,1 
              C 0.02,1 0,0.98 0,0.95 
              Z"
            />
          </clipPath>
        </defs>
      </svg>

      <motion.button
        onClick={onClick}
        whileHover={{
          rotateX: 5,
          rotateY: -3,
          y: -8,
          transition: { type: "spring", stiffness: 300, damping: 20 },
        }}
        whileTap={{ scale: 0.97 }}
        className="w-full text-left relative overflow-hidden will-change-transform bg-[#0a1628]/90 backdrop-blur-xl"
        style={{
          clipPath: `url(#${clipId})`,
          filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.4))",
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500 opacity-30 group-hover:opacity-100"
          style={{
            clipPath: `url(#${clipId})`,
            padding: "1.5px",
            background: `linear-gradient(135deg, ${subject.color}, transparent 50%, rgba(255,255,255,0.1))`,
          }}
        >
          <div
            className="w-full h-full bg-[#0a1628]"
            style={{ clipPath: `url(#${clipId})` }}
          />
        </div>

        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-[0.15] transition-opacity duration-700 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 15% 5%, ${subject.color}, transparent 40%)`,
          }}
        />

        <div className="p-6 pt-10 relative z-10">
          <div className="absolute top-3 left-4 flex items-center gap-2">
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{
                background: subject.color,
                boxShadow: `0 0 10px ${subject.color}`,
              }}
            />
            <span className="text-[8px] font-mono font-black tracking-[0.2em] text-white/30 group-hover:text-white/60 transition-colors uppercase">
              {subject.name.slice(0, 3)}
            </span>
          </div>

          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-cream font-display text-base font-bold leading-tight">
                {subject.name}
              </p>
              <p
                className="font-mono text-xs mt-0.5 opacity-70"
                style={{ color: subject.color }}
              >
                {subject.total} topics
              </p>
            </div>
          </div>

          <SubjectDonut subject={subject} size={120} />

          <div className="mt-4">
            <div className="h-1 rounded-full overflow-hidden bg-white/5">
              <motion.div
                className="h-full rounded-full"
                style={{ background: subject.color }}
                initial={{ width: 0 }}
                whileInView={{ width: `${subject.percent}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.2 }}
              />
            </div>
            <div className="flex justify-between mt-1.5 text-[10px] font-mono">
              <span style={{ color: subject.color }} className="opacity-80">
                {subject.completed} done
              </span>
              <span className="text-cream/20">{subject.pending} left</span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-1.5 text-xs font-mono text-cream/40 group-hover:text-gold-400 transition-colors">
            <span>Open folder</span>
            <span className="group-hover:translate-x-1 transition-transform inline-block">
              →
            </span>
          </div>
        </div>
      </motion.button>
    </motion.div>
  );
}

// Angled "exhibit tag" stat pill
function StatPill({ icon: Icon, label, value, color }) {
  return (
    <div
      className="flex items-center gap-2.5"
      style={{
        padding: "8px 18px 8px 12px",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
        clipPath:
          "polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%)",
      }}
    >
      <Icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color }} />
      <span className="text-cream/25 font-mono text-[10px] uppercase tracking-wider">
        {label}
      </span>
      <span className="font-mono text-xs font-bold" style={{ color }}>
        {typeof value === "number" ? value.toLocaleString() : value}
      </span>
    </div>
  );
}

// Chart legend item — styled as a small exhibit marker
function ExhibitLegend({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <div
        className="w-2.5 h-2.5"
        style={{
          background: color,
          clipPath: "polygon(0 0, 80% 0, 100% 20%, 100% 100%, 20% 100%, 0 80%)",
        }}
      />
      <span className="text-cream/25 font-mono text-[9px] uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}

// Skeleton — uses the same clipped geometry as SubjectCard
function SkeletonGrid() {
  const ids = ["sk-a", "sk-b", "sk-c", "sk-d", "sk-e", "sk-f"];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {ids.map((id, i) => (
        <SkeletonCard key={id} delay={i * 0.06} />
      ))}
    </div>
  );
}

function SkeletonCard({ delay = 0 }) {
  const clipId = useId();
  return (
    <div style={{ perspective: "1200px" }}>
      <svg width="0" height="0" className="absolute">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path
              d="
              M 0,0.06 
              C 0,0.02 0.02,0 0.05,0 
              L 0.22,0 
              C 0.25,0 0.27,0.01 0.29,0.03 
              L 0.34,0.07 
              C 0.36,0.09 0.38,0.1 0.41,0.1 
              L 0.95,0.1 
              C 0.98,0.1 1,0.12 1,0.15 
              L 1,0.95 
              C 1,0.98 0.98,1 0.95,1 
              L 0.05,1 
              C 0.02,1 0,0.98 0,0.95 
              Z"
            />
          </clipPath>
        </defs>
      </svg>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay, duration: 0.4 }}
        className="h-64 bg-white/[0.03]"
        style={{
          clipPath: `url(#${clipId})`,
          animation: `pulse 2s ease-in-out ${delay}s infinite`,
        }}
      />
    </div>
  );
}
