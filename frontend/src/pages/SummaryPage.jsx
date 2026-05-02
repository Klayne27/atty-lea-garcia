import React, { useId, useMemo, useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
import {
  BookOpen,
  Scale,
  CheckCircle2,
  Circle,
  TrendingUp,
  Filter,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
} from "lucide-react";
import { useSubjects } from "../hooks/useSyllabus";
import { useStudyStore } from "../store/studyStore";
import SubjectDonut from "../components/study/SubjectDonut";
import CommandPalette from "../components/study/CommandPalette";
import GoldDatePicker from "../components/GoldDatePicker";

// ─── Constants ─────────────────────────────────────────────────────────────────
const TOTAL_TOPICS = 2080;
const EXAM_DATE_KEY = "barExamDate";

// ─── Motion presets ────────────────────────────────────────────────────────────
const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.12 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

// ─── Helpers ───────────────────────────────────────────────────────────────────
function pad(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

function getDiffParts(ms) {
  const totalSec = Math.max(0, ms / 1000);
  return {
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: Math.floor(totalSec % 60),
  };
}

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
      {/* was 0.35 — raised to 0.65 so "Left" is actually readable */}
      <p style={{ color: "rgba(245,240,232,0.65)" }}>◦ Left: {left}</p>
    </div>
  );
}

// ─── Backdrop ─────────────────────────────────────────────────────────────────
function Backdrop() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
      <div
        className="absolute inset-0 opacity-[0.1]"
        style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(201,168,76,0.15) 1px, transparent 0)`,
          backgroundSize: "40px 40px",
        }}
      />
      {/* These are purely decorative watermarks — intentionally faint */}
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
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-gold-400/5 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-navy-400/10 blur-[100px]" />
    </div>
  );
}

// ─── Countdown Tile ───────────────────────────────────────────────────────────
function CountdownTile({ value, label, color }) {
  return (
    <div className="flex flex-col items-center">
      <div
        className="relative flex items-center justify-center w-full"
        style={{
          background: "rgba(6,14,26,0.8)",
          border: `1px solid ${color}25`,
          clipPath:
            "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
          padding: "16px 8px 12px",
        }}
      >
        <div
          className="absolute top-0 left-0 right-0 h-[1.5px]"
          style={{
            background: `linear-gradient(90deg, transparent, ${color}60, transparent)`,
          }}
        />
        <span
          className="font-mono font-bold tabular-nums leading-none"
          style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)", color }}
        >
          {pad(value)}
        </span>
      </div>
      {/* was /25 — raised to /50 so tile labels are legible */}
      <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-cream/50 mt-2">
        {label}
      </span>
    </div>
  );
}

// ─── Bar Exam Countdown ───────────────────────────────────────────────────────
function BarExamCountdown({ examDate, onDateChange, totals }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!examDate) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [examDate]);

  const examMs = examDate ? new Date(examDate + "T00:00:00").getTime() : null;
  const diff = examMs !== null ? examMs - now : null;

  const color = "#C9A84C";
  const parts = diff !== null ? getDiffParts(diff) : null;
  const isPast = diff !== null && diff <= 0;

  const urgencyPct = useMemo(() => {
    if (!examDate || diff === null || diff <= 0) return 100;
    const examMsValue = new Date(examDate + "T00:00:00").getTime();
    const windowMs = 365 * 86400 * 1000;
    const startMs = examMsValue - windowMs;
    const nowMs = examMsValue - diff;
    const elapsed = nowMs - startMs;
    return Math.min(100, Math.max(0, (elapsed / windowMs) * 100));
  }, [examDate, diff]);

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  return (
    <motion.div variants={fadeUp} className="my-10">
      {/* Section label — was /40, raised to /60 */}
      <div className="flex items-center gap-3 mb-4">
        <CalendarDays className="w-3 h-3 text-gold-400/60" />
        <span className="text-gold-400/60 font-mono text-[9px] uppercase tracking-[0.3em]">
          Bar Exam Countdown
        </span>
        <div className="h-px flex-1 bg-gradient-to-r from-gold-400/15 to-transparent" />
      </div>

      <div
        className="relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, rgba(15,32,64,0.6) 0%, rgba(6,14,26,0.85) 100%)",
          border: `1px solid ${color}18`,
          clipPath:
            "polygon(0 0, calc(100% - 24px) 0, 100% 24px, 100% 100%, 24px 100%, 0 calc(100% - 24px))",
        }}
      >
        {/* Corner accents — decorative, intentionally faint */}
        <svg
          className="absolute top-0 right-0 pointer-events-none"
          width="32"
          height="32"
          viewBox="0 0 32 32"
        >
          <path
            d="M0,0 L32,0 L32,32"
            fill="none"
            stroke={color}
            strokeWidth="1"
            strokeOpacity="0.2"
          />
        </svg>
        <svg
          className="absolute bottom-0 left-0 pointer-events-none"
          width="32"
          height="32"
          viewBox="0 0 32 32"
        >
          <path
            d="M32,32 L0,32 L0,0"
            fill="none"
            stroke={color}
            strokeWidth="1"
            strokeOpacity="0.1"
          />
        </svg>

        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
            <div className="flex-1 max-w-xs">
              <GoldDatePicker
                value={examDate}
                onChange={onDateChange}
                placeholder="Set your exam date…"
                minDate={todayStr}
              />
            </div>
            {examDate && !isPast && parts && (
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
                {/* was /30 — raised to /55 */}
                <span className="font-mono text-[10px] text-cream/55 uppercase tracking-widest">
                  {parts.days} days remaining
                </span>
              </div>
            )}
          </div>

          {!examDate && (
            <div
              className="flex items-center justify-center py-8"
              style={{ border: "1px dashed rgba(201,168,76,0.12)" }}
            >
              {/* was /20 — raised to /45 so the prompt is actually readable */}
              <p className="font-mono text-xs text-cream/45 uppercase tracking-[0.25em]">
                Select your exam date to begin
              </p>
            </div>
          )}

          {examDate && isPast && (
            <div
              className="flex items-center justify-center py-8"
              style={{ border: `1px solid ${color}20` }}
            >
              <p className="font-mono text-sm text-gold-400/70 uppercase tracking-widest">
                Exam date has passed
              </p>
            </div>
          )}

          {examDate && !isPast && parts && (
            <>
              <div className="grid grid-cols-4 gap-3">
                <CountdownTile value={parts.days} label="Days" color={color} />
                <CountdownTile value={parts.hours} label="Hours" color={`${color}CC`} />
                <CountdownTile
                  value={parts.minutes}
                  label="Minutes"
                  color={`${color}99`}
                />
                <CountdownTile
                  value={parts.seconds}
                  label="Seconds"
                  color={`${color}66`}
                />
              </div>

              {/* Urgency bar */}
              <div className="mt-5">
                <div
                  className="h-[3px] bg-white/5 overflow-hidden"
                  style={{ borderRadius: 0 }}
                >
                  <motion.div
                    className="h-full"
                    style={{
                      background: `linear-gradient(90deg, ${color}80, ${color})`,
                      borderRadius: 0,
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${urgencyPct}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
                {/* Decorative scale labels — kept faint intentionally, they are axis markers not content */}
                <div className="flex justify-between mt-1.5 font-mono text-[9px] text-cream/30 uppercase tracking-wider">
                  <span>365 days out</span>
                  <span>exam day</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Pace Calculator ──────────────────────────────────────────────────────────
function PaceCalculator({ examDate, completedTopics = 0 }) {
  const [topicsPerDay, setTopicsPerDay] = useState(10);
  const remaining = Math.max(0, TOTAL_TOPICS - completedTopics);
  const color = "#C9A84C";

  const todayMs = useMemo(() => new Date().setHours(0, 0, 0, 0), []);

  const daysNeeded = topicsPerDay > 0 ? Math.ceil(remaining / topicsPerDay) : Infinity;
  const weeksNeeded = Math.ceil(daysNeeded / 7);

  const finishDate = useMemo(() => {
    if (!isFinite(daysNeeded)) return null;
    const d = new Date(todayMs);
    d.setDate(d.getDate() + daysNeeded);
    return d;
  }, [daysNeeded, todayMs]);

  const finishDateStr = finishDate
    ? finishDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";

  const examAnalysis = useMemo(() => {
    if (!examDate || !isFinite(daysNeeded)) return null;
    const examMs = new Date(examDate + "T00:00:00").getTime();
    const daysUntilExam = Math.max(0, Math.floor((examMs - todayMs) / 86400000));
    if (daysUntilExam === 0) return null;
    const neededPace = Math.ceil(remaining / daysUntilExam);
    const bufferDays = daysUntilExam - daysNeeded;
    const onTrack = daysNeeded <= daysUntilExam;
    return { daysUntilExam, neededPace, bufferDays, onTrack };
  }, [examDate, daysNeeded, remaining, todayMs]);

  const adjust = (delta) => setTopicsPerDay((v) => Math.min(100, Math.max(1, v + delta)));

  return (
    <motion.div variants={fadeUp} className="mb-10">
      {/* Section label — was /40, raised to /60 */}
      <div className="flex items-center gap-3 mb-4">
        <Scale className="w-3 h-3 text-gold-400/60" />
        <span className="text-gold-400/60 font-mono text-[9px] uppercase tracking-[0.3em]">
          Pace Calculator
        </span>
        <div className="h-px flex-1 bg-gradient-to-r from-gold-400/15 to-transparent" />
      </div>

      <div
        className="relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, rgba(15,32,64,0.5) 0%, rgba(6,14,26,0.8) 100%)",
          border: `1px solid rgba(255,255,255,0.06)`,
          clipPath:
            "polygon(24px 0, 100% 0, 100% calc(100% - 24px), calc(100% - 24px) 100%, 0 100%, 0 24px)",
        }}
      >
        <svg
          className="absolute top-0 left-0 pointer-events-none"
          width="32"
          height="32"
          viewBox="0 0 32 32"
        >
          <path
            d="M32,0 L0,0 L0,32"
            fill="none"
            stroke={color}
            strokeWidth="1"
            strokeOpacity="0.15"
          />
        </svg>

        <div className="p-6">
          {/* Stepper input */}
          <div className="flex items-center justify-between mb-6">
            <div>
              {/* was /30 — raised to /55 */}
              <p className="font-mono text-[14px] uppercase tracking-[0.25em] text-cream/55 mb-1">
                Topics per day
              </p>
              {/* was /20 — raised to /45 */}
              <p className="font-serif text-sm italic text-cream/45">
                {TOTAL_TOPICS.toLocaleString()} total · {completedTopics.toLocaleString()}{" "}
                done · {remaining.toLocaleString()} left
              </p>
            </div>

            <div className="flex items-center gap-0">
              <button
                onClick={() => adjust(-1)}
                className="w-8 h-10 flex items-center justify-center transition-colors text-cream/40 hover:text-cream/80"
                style={{
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRight: "none",
                }}
              >
                <Minus className="w-3 h-3" />
              </button>
              <div
                className="w-16 h-10 flex items-center justify-center font-mono font-bold text-lg tabular-nums"
                style={{
                  background: `${color}10`,
                  border: `1px solid ${color}30`,
                  color,
                }}
              >
                {topicsPerDay}
              </div>
              <button
                onClick={() => adjust(1)}
                className="w-8 h-10 flex items-center justify-center transition-colors text-cream/40 hover:text-cream/80"
                style={{ border: "1px solid rgba(255,255,255,0.07)", borderLeft: "none" }}
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Slider */}
          <div className="mb-6">
            <input
              type="range"
              min={1}
              max={100}
              step={1}
              value={topicsPerDay}
              onChange={(e) => setTopicsPerDay(Number(e.target.value))}
              className="w-full"
              style={{ accentColor: color }}
            />
            {/* Scale hints — slightly elevated from /15 to /35 since they give useful context */}
            <div className="flex justify-between font-mono text-[9px] text-cream/35 mt-1">
              <span>1/day</span>
              <span>50/day</span>
              <span>100/day</span>
            </div>
          </div>

          {/* Result stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            <StatBlock
              label="Days needed"
              value={isFinite(daysNeeded) ? daysNeeded.toLocaleString() : "∞"}
              color={color}
              highlight
            />
            <StatBlock
              label="Weeks"
              value={isFinite(weeksNeeded) ? weeksNeeded.toLocaleString() : "∞"}
              color="rgba(245,240,232,0.75)"
            />
            <StatBlock
              label="Finish date"
              value={finishDateStr}
              color="rgba(245,240,232,0.75)"
              small
            />
            <StatBlock
              label="Daily target"
              value={`${topicsPerDay}/day`}
              color="rgba(245,240,232,0.75)"
            />
          </div>

          <AnimatePresence>
            {examAnalysis && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <ExamAlignmentBadge analysis={examAnalysis} topicsPerDay={topicsPerDay} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Stat Block ───────────────────────────────────────────────────────────────
function StatBlock({ label, value, color, highlight = false, small = false }) {
  return (
    <div
      style={{
        background: highlight ? "rgba(201,168,76,0.06)" : "rgba(255,255,255,0.02)",
        border: `1px solid ${highlight ? "rgba(201,168,76,0.2)" : "rgba(255,255,255,0.06)"}`,
        clipPath: highlight
          ? "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%)"
          : undefined,
        padding: "12px",
      }}
    >
      {/* was /25 — raised to /50 */}
      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cream/50 mb-1.5">
        {label}
      </p>
      <p
        className={`font-mono font-bold leading-tight tabular-nums ${small ? "text-sm" : "text-lg"}`}
        style={{ color }}
      >
        {value}
      </p>
    </div>
  );
}

// ─── Exam Alignment Badge ─────────────────────────────────────────────────────
function ExamAlignmentBadge({ analysis, topicsPerDay }) {
  const { daysUntilExam, neededPace, bufferDays, onTrack } = analysis;
  const shortfall = neededPace - topicsPerDay;

  if (onTrack) {
    return (
      <div
        className="flex items-start gap-3 p-3 mt-1"
        style={{
          background: "rgba(52,211,153,0.06)",
          border: "1px solid rgba(52,211,153,0.15)",
        }}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1 flex-shrink-0" />
        <div>
          <p className="font-mono text-xs text-emerald-400/90">On track</p>
          {/* was /30 — raised to /60 */}
          <p className="font-mono text-[10px] text-cream/60 mt-0.5">
            Finishing {Math.abs(bufferDays)} days before the exam at this pace. Minimum
            needed: {neededPace}/day.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex items-start gap-3 p-3 mt-1"
      style={{
        background: shortfall > 20 ? "rgba(239,68,68,0.06)" : "rgba(251,191,36,0.06)",
        border: `1px solid ${shortfall > 20 ? "rgba(239,68,68,0.15)" : "rgba(251,191,36,0.15)"}`,
      }}
    >
      <div
        className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
        style={{ background: shortfall > 20 ? "#ef4444" : "#fbbf24" }}
      />
      <div>
        <p
          className="font-mono text-[14px]"
          style={{
            color: shortfall > 20 ? "rgba(239,68,68,0.9)" : "rgba(251,191,36,0.9)",
          }}
        >
          {shortfall > 20 ? "Behind pace" : "Slightly behind"}
        </p>
        {/* was /30 — raised to /60 */}
        <p className="font-mono text-[12px] text-cream/60 mt-0.5">
          Need {neededPace}/day to finish before the exam ({daysUntilExam} days away).
          Increase by {shortfall} topics/day.
        </p>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function SummaryPage() {
  const navigate = useNavigate();
  const { data: subjects = [], isLoading, error } = useSubjects();
  const { subjectFilter, toggleSubjectFilter, clearSubjectFilter, openSearch } =
    useStudyStore();

  const [examDate, setExamDate] = useState(
    () => localStorage.getItem(EXAM_DATE_KEY) ?? "",
  );

  const handleExamDateChange = (val) => {
    setExamDate(val);
    if (val) localStorage.setItem(EXAM_DATE_KEY, val);
    else localStorage.removeItem(EXAM_DATE_KEY);
  };

  const displayed = useMemo(() => {
    if (!subjectFilter.length) return subjects;
    return subjects.filter((s) => subjectFilter.includes(s.slug));
  }, [subjects, subjectFilter]);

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
  const overAllPctWithDecimal =
    totals.total > 0 ? ((totals.completed / totals.total) * 100).toFixed(1) : 0;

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
          {/* ── HEADER ─────────────────────────────────────────────────────── */}
          <motion.div variants={fadeUp} className="relative mb-14">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-10 bg-gradient-to-r from-transparent to-gold-400/60" />
              {/* was /50 — raised to /65 */}
              <span className="text-gold-400/65 font-mono text-[10px] uppercase tracking-[0.35em]">
                Syllabus Progress
              </span>
              <div className="h-px flex-1 bg-gradient-to-r from-gold-400/20 to-transparent" />
            </div>

            <h1 className="font-display text-5xl md:text-7xl text-cream font-black leading-[0.9] tracking-tight mb-3">
              Bar Coverage{" "}
              <span className="relative inline-block" style={{ color: "#C9A84C" }}>
                2026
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

            {/* was /35 — raised to /60 */}
            <p className="text-cream/60 font-mono text-xs italic mt-4">
              {isLoading
                ? "Loading your progress…"
                : `${totals.completed.toLocaleString()} of ${totals.total.toLocaleString()} topics studied`}
            </p>
          </motion.div>

          {/* ── OVERALL PROGRESS ───────────────────────────────────────────── */}
          <motion.div variants={fadeUp} className="mb-10 relative">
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
              {/* was /60 — kept, it's already ok */}
              <span className="text-gold-400/60 font-mono text-[10px] uppercase tracking-[0.25em]">
                Overall completion
              </span>
              <span className="text-gold-400 font-mono font-bold text-xs ml-4">
                {overAllPctWithDecimal}%
              </span>
            </div>

            <div
              className="relative h-3 overflow-hidden bg-white/5"
              style={{ borderRadius: 2 }}
            >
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

            {/* was /20 — raised to /45 */}
            <div className="flex justify-between mt-2 text-cream/45 font-mono text-[9px] tracking-wider uppercase">
              <span>{totals.completed.toLocaleString()} done</span>
              <span>{(totals.total - totals.completed).toLocaleString()} remaining</span>
            </div>
          </motion.div>

          {/* ── STAT PILLS ─────────────────────────────────────────────────── */}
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
              color="rgba(245,240,232,0.55)"
            />
            <StatPill
              icon={TrendingUp}
              label="Progress"
              value={`${overAllPctWithDecimal}%`}
              color="#C9A84C"
            />
          </motion.div>

          {/* ── SEARCH & FILTER BAR ────────────────────────────────────────── */}
          <motion.div variants={fadeUp} className="mb-10">
            <div className="flex items-center gap-3 mb-4">
              <Filter className="w-3 h-3 text-cream/40" />
              {/* was /20 — raised to /45 */}
              <span className="text-cream/45 font-mono text-[9px] uppercase tracking-[0.3em]">
                Filter subjects
              </span>
              <div className="h-px flex-1 bg-white/5" />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={openSearch}
                className="group flex items-center gap-2 font-mono text-xs text-cream/50 hover:text-cream/80 transition-colors"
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
                  className="text-cream/35 text-[10px] border border-cream/15 px-1 py-0.5"
                  style={{ borderRadius: 3 }}
                >
                  ⌘K
                </kbd>
              </button>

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
                      // was /35 inactive — raised to /55
                      color: active ? s.color : "rgba(245,240,232,0.55)",
                    }}
                  >
                    {s.name.replace(" Law", "")}
                    {active && <span className="ml-1.5 opacity-70">✕</span>}
                  </button>
                );
              })}

              {subjectFilter.length > 0 && (
                // was /20 — raised to /45
                <button
                  onClick={clearSubjectFilter}
                  className="text-cream/45 hover:text-cream/70 font-mono text-[10px] tracking-widest uppercase transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* ── SUBJECT GRID ───────────────────────────────────────────────────── */}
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

        {/* ── COMPARISON CHART ───────────────────────────────────────────────── */}
        {!isLoading && subjects.length > 0 && (
          <motion.div
            className="mt-14 relative"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg, #0f2040 0%, #060e1a 100%)",
                border: "1px solid rgba(201,168,76,0.12)",
                clipPath:
                  "polygon(0 0, calc(100% - 32px) 0, 100% 32px, 100% 100%, 32px 100%, 0 calc(100% - 32px))",
              }}
            >
              {/* Corner accents — decorative */}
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
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse at 10% 0%, rgba(201,168,76,0.06) 0%, transparent 50%)",
                }}
              />

              <div className="p-6 md:p-10 relative">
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
                      {/* was /60 — fine as-is */}
                      <p className="text-gold-400/60 font-mono text-[10px] uppercase tracking-[0.3em]">
                        Subject Comparison
                      </p>
                    </div>
                    {/* was /25 — raised to /50 */}
                    <p className="text-cream/50 font-serif text-sm italic">
                      Topics completed vs pending per subject
                    </p>
                  </div>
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
                        // was 0.3 — raised to 0.55
                        fill: "rgba(245,240,232,0.55)",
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

                {/* "exhibit A" — purely decorative divider, intentionally faint */}
                <div className="mt-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-gradient-to-r from-gold-400/20 to-transparent" />
                  <span className="text-cream/40 font-mono text-[9px] uppercase tracking-[0.3em]">
                    exhibit A
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-l from-gold-400/20 to-transparent" />
                </div>
              </div>
            </div>

            {/* ── BAR EXAM COUNTDOWN ─────────────────────────────────────────── */}
            <BarExamCountdown
              examDate={examDate}
              onDateChange={handleExamDateChange}
              totals={totals}
            />

            {/* ── PACE CALCULATOR ────────────────────────────────────────────── */}
            <PaceCalculator examDate={examDate} completedTopics={totals.completed} />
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
            <path d="M 0,0.06 C 0,0.02 0.02,0 0.05,0 L 0.22,0 C 0.25,0 0.27,0.01 0.29,0.03 L 0.34,0.07 C 0.36,0.09 0.38,0.1 0.41,0.1 L 0.95,0.1 C 0.98,0.1 1,0.12 1,0.15 L 1,0.95 C 1,0.98 0.98,1 0.95,1 L 0.05,1 C 0.02,1 0,0.98 0,0.95 Z" />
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
        className="group w-full text-left relative overflow-hidden will-change-transform bg-[#0a1628]/90 backdrop-blur-xl"
        style={{
          clipPath: `url(#${clipId})`,
          filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.4))",
        }}
      >
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background: `linear-gradient(135deg, ${subject.color}15 0%, transparent 100%)`,
          }}
        />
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
          className="absolute inset-0 opacity-0 group-hover:opacity-[0.12] transition-opacity duration-700 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 15% 5%, ${subject.color}, transparent 60%), radial-gradient(circle at 85% 95%, ${subject.color}80, transparent 60%)`,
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
            {/* was /30 — raised to /55 so the subject abbreviation tab is readable */}
            <span className="text-[8px] font-mono font-black tracking-[0.2em] text-white/55 group-hover:text-white/80 transition-colors uppercase">
              {subject.name.slice(0, 3)}
            </span>
          </div>

          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-cream font-display text-base font-bold leading-tight">
                {subject.name}
              </p>
              <p
                className="font-mono text-xs mt-0.5 opacity-80"
                style={{ color: subject.color }}
              >
                {subject.total} topics
              </p>
            </div>
          </div>

          <div className="relative">
            <div
              className="absolute inset-0 blur-3xl opacity-10 pointer-events-none"
              style={{ background: subject.color }}
            />
            <SubjectDonut subject={subject} size={120} />
          </div>

          <div className="mt-4">
            <div className="h-1 rounded-full overflow-hidden bg-white/5">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: `linear-gradient(90deg, ${subject.color}80, ${subject.color})`,
                }}
                initial={{ width: 0 }}
                whileInView={{ width: `${subject.percent}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.2 }}
              />
            </div>
            <div className="flex justify-between mt-1.5 text-[10px] font-mono">
              <span style={{ color: subject.color }} className="opacity-90">
                {subject.completed} done
              </span>
              {/* was /20 — raised to /45 */}
              <span className="text-cream/45">{subject.pending} left</span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-1.5 text-xs font-mono text-cream/50 group-hover:text-gold-400 transition-colors">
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
      {/* was /25 — raised to /50 */}
      <span className="text-cream/50 font-mono text-[10px] uppercase tracking-wider">
        {label}
      </span>
      <span className="font-mono text-xs font-bold" style={{ color }}>
        {typeof value === "number" ? value.toLocaleString() : value}
      </span>
    </div>
  );
}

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
      {/* was /25 — raised to /50 */}
      <span className="text-cream/50 font-mono text-[9px] uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {["sk-a", "sk-b", "sk-c", "sk-d", "sk-e", "sk-f"].map((id, i) => (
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
            <path d="M 0,0.06 C 0,0.02 0.02,0 0.05,0 L 0.22,0 C 0.25,0 0.27,0.01 0.29,0.03 L 0.34,0.07 C 0.36,0.09 0.38,0.1 0.41,0.1 L 0.95,0.1 C 0.98,0.1 1,0.12 1,0.15 L 1,0.95 C 1,0.98 0.98,1 0.95,1 L 0.05,1 C 0.02,1 0,0.98 0,0.95 Z" />
          </clipPath>
        </defs>
      </svg>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay, duration: 0.4 }}
        className="h-64 bg-white/[0.03]"
        style={{ clipPath: `url(#${clipId})` }}
      />
    </div>
  );
}
