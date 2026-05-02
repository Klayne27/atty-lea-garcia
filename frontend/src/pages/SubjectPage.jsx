import { useMemo, useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, Link } from "react-router-dom";
import {
  ChevronLeft,
  Search,
  X,
  RotateCcw,
  ChevronsDownUp,
  ChevronsUpDown,
  Scale,
  BookOpen,
} from "lucide-react";
import { useSubjectTree } from "../hooks/useSyllabus";
import { useResetSubject } from "../hooks/useSyllabus";
import { useStudyStore } from "../store/studyStore";
import { hydrateTree, getSectionStats, filterTree } from "../utils/treeHydration";
import TreeNode from "../components/study/TreeNode";
import TopicBarChart from "../components/study/TopicBarChart";
import ProgressRing from "../components/study/ProgressRing";
import CommandPalette from "../components/study/CommandPalette";

// ─── Motion presets ────────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

// ─── Backdrop — receives the subject color so it can tint accordingly ──────────
function PageBackdrop({ color }) {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
      {/* Base */}
      <div className="absolute inset-0 bg-[#050d1a]" />

      {/* Primary bloom — upper left, tinted with subject color */}
      <motion.div
        className="absolute"
        style={{
          top: "-20%",
          left: "-15%",
          width: "70%",
          height: "70%",
          background: `radial-gradient(ellipse, ${color}12 0%, transparent 65%)`,
          filter: "blur(50px)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2 }}
      />

      {/* Secondary bloom — lower right, cool blue anchor */}
      <div
        className="absolute"
        style={{
          bottom: "-20%",
          right: "-10%",
          width: "65%",
          height: "60%",
          background: `radial-gradient(ellipse, ${color}12 0%, transparent 65%)`,
          filter: "blur(40px)",
        }}
      />

      {/* Center ambient — very subtle subject-color warmth in the reading area */}
      <motion.div
        className="absolute"
        style={{
          top: "30%",
          left: "35%",
          width: "50%",
          height: "45%",
          background: `radial-gradient(ellipse, ${color}06 0%, transparent 70%)`,
          filter: "blur(70px)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, delay: 0.3 }}
      />

      {/* Legal ruled lines */}
      {Array.from({ length: 14 }).map((_, i) => (
        <div
          key={i}
          className="absolute left-0 right-0 h-px"
          style={{
            top: `${6 + i * 6.5}%`,
            background: `linear-gradient(90deg, transparent 5%, ${color}14 30%, ${color}14 70%, transparent 95%)`,
          }}
        />
      ))}

      {/* Vertical margin line — left side */}
      <div
        className="absolute top-0 bottom-0"
        style={{
          left: "6%",
          width: "1px",
          background: `linear-gradient(180deg, transparent 5%, ${color}0A 20%, ${color}0A 80%, transparent 95%)`,
        }}
      />

      {/* Top-right decorative seal — watermarked */}
      <svg
        className="absolute top-8 right-8 opacity-[0.04] pointer-events-none"
        width="160"
        height="160"
        viewBox="0 0 160 160"
      >
        <circle cx="80" cy="80" r="76" fill="none" stroke={color} strokeWidth="1" />
        <circle
          cx="80"
          cy="80"
          r="63"
          fill="none"
          stroke={color}
          strokeWidth="0.5"
          strokeDasharray="4 6"
        />
        <circle cx="80" cy="80" r="50" fill="none" stroke={color} strokeWidth="1" />
        <text
          x="80"
          y="76"
          textAnchor="middle"
          fill={color}
          fontFamily="serif"
          fontSize="8"
          letterSpacing="2"
        >
          REPUBLIC OF THE
        </text>
        <text
          x="80"
          y="90"
          textAnchor="middle"
          fill={color}
          fontFamily="serif"
          fontSize="8"
          letterSpacing="2"
        >
          PHILIPPINES
        </text>
        {/* Small star */}
        <path
          d="M80,34 L83,44 L93,44 L85,50 L88,60 L80,54 L72,60 L75,50 L67,44 L77,44 Z"
          fill="none"
          stroke={color}
          strokeWidth="0.8"
        />
      </svg>

      {/* Bottom-left document corner fold */}
      <svg
        className="absolute bottom-0 left-0 opacity-[0.04] pointer-events-none"
        width="110"
        height="110"
        viewBox="0 0 110 110"
      >
        <path d="M0,110 L0,18 L18,0 L110,0" fill="none" stroke={color} strokeWidth="1" />
        <path
          d="M0,90 L0,36 L36,0 L90,0"
          fill="none"
          stroke={color}
          strokeWidth="0.5"
          strokeDasharray="3 5"
        />
      </svg>

      {/* Subtle noise texture */}
      <div
        className="absolute inset-0 opacity-[0.018]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "180px 180px",
        }}
      />
    </div>
  );
}

export default function SubjectPage() {
  const { slug } = useParams();
  const { data, isLoading, error } = useSubjectTree(slug);
  const resetMutation = useResetSubject();
  const { setActiveSubject, expandAll, collapseAll, openSearch } = useStudyStore();

  const [localFilter, setLocalFilter] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const filterInputRef = useRef(null);
  const treeScrollRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(52); // Initial percentage
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef(null);

  const startResizing = (e) => {
    setIsResizing(true);
  };

  const stopResizing = () => {
    setIsResizing(false);
  };

  const resize = (e) => {
    if (isResizing && containerRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      const newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;

      // Constrain the resize between 30% and 70%
      if (newWidth > 30 && newWidth < 70) {
        setLeftWidth(newWidth);
      }
    }
  };

  useEffect(() => {
    if (isResizing) {
      window.addEventListener("mousemove", resize);
      window.addEventListener("mouseup", stopResizing);
      document.body.style.cursor = "col-resize"; // Visual feedback
    } else {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
      document.body.style.cursor = "default";
    }
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [isResizing]);

  useEffect(() => {
    if (slug) setActiveSubject(slug);
  }, [slug, setActiveSubject]);

  const subject = data?.subject;
  const rawNodes = data?.nodes ?? [];

  const filteredNodes = useMemo(
    () => (localFilter.trim().length >= 1 ? filterTree(rawNodes, localFilter) : rawNodes),
    [rawNodes, localFilter],
  );

  const tree = useMemo(() => hydrateTree(filteredNodes), [filteredNodes]);
  const sectionStats = useMemo(() => getSectionStats(rawNodes), [rawNodes]);

  const completed = rawNodes.filter((n) => n.completed).length;
  const total = rawNodes.length;
  const percent = total > 0 ? ((completed / total) * 100).toFixed(1) : 0;
  const pending = total - completed;
  const color = subject?.color ?? "#C9A84C";

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    resetMutation.mutate(
      { subjectId: subject._id, subjectSlug: slug },
      { onSuccess: () => setConfirmReset(false) },
    );
  };

  if (error) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center flex-col gap-4">
        <p className="text-red-400 font-mono">Failed to load subject tree.</p>
        <Link to="/study" className="text-gold-400 font-mono text-sm underline">
          ← Back to summary
        </Link>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <PageBackdrop color={color} />
      <CommandPalette />

      <div className="relative z-10 max-w-7xl mx-auto py-16 md:py-20 px-6">
        {/* ── SUBJECT HEADER ──────────────────────────────────────────────────── */}
        <motion.div
          className="mb-10"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.08 } } }}
        >
          {/* Back nav */}
          <motion.div variants={fadeUp}>
            <Link
              to="/study"
              className="inline-flex items-center gap-1.5 font-mono text-xs mb-6 transition-colors group"
              style={{ color: "rgba(245,240,232,0.25)" }}
            >
              <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span className="group-hover:text-cream/75 transition-colors">
                All subjects
              </span>
            </Link>
          </motion.div>

          {/* Main header row */}
          <motion.div
            variants={fadeUp}
            className="flex flex-col md:flex-row items-start gap-6 mb-6"
          >
            {/* Progress ring */}
            <div className="relative flex-shrink-0">
              <ProgressRing percent={percent} color={color} size={110} strokeWidth={7}>
                <div className="text-center">
                  <p className="font-display text-xl font-bold" style={{ color }}>
                    {percent}%
                  </p>
                </div>
              </ProgressRing>
            </div>

            {/* Title block */}
            <div className="flex-1 min-w-0 w-full">
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: color, boxShadow: `0 0 8px ${color}` }}
                />
                <span
                  className="font-mono text-[10px] uppercase tracking-[0.3em]"
                  style={{ color: `${color}80` }}
                >
                  Subject Study
                </span>
              </div>

              <h1 className="font-display text-3xl md:text-5xl text-cream font-black leading-[0.95] tracking-tight">
                {isLoading ? <span className="opacity-20">Loading…</span> : subject?.name}
              </h1>

              <div className="flex flex-wrap items-center gap-1 mt-3">
                <InlineStat label="Total" value={total} color={color} />
                <span className="text-cream/35 font-mono text-xs mx-1">·</span>
                <InlineStat label="Done" value={completed} color="#34D399" />
                <span className="text-cream/35 font-mono text-xs mx-1">·</span>
                <InlineStat label="Left" value={pending} color="rgba(255,255,255,0.3)" />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto mt-2 md:mt-0">
              <ActionButton
                onClick={() => expandAll(rawNodes)}
                title="Expand all"
                color={color}
              >
                <ChevronsUpDown className="w-4 h-4" />
              </ActionButton>
              <ActionButton onClick={collapseAll} title="Collapse all" color={color}>
                <ChevronsDownUp className="w-4 h-4" />
              </ActionButton>
              <Link
                to={`/study/${slug}/flashcards`}
                className="flex items-center gap-1.5 font-mono text-xs transition-all duration-200"
                style={{
                  padding: "8px 18px 8px 12px",
                  clipPath:
                    "polygon(0 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 0 100%)",
                  background: "rgba(255,255,255,0.03)",
                  border: `1px solid rgba(255,255,255,0.08)`,
                  color: "rgba(245,240,232,0.55)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = `${color}10`;
                  e.currentTarget.style.color = color;
                  e.currentTarget.style.borderColor = `${color}30`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                  e.currentTarget.style.color = "rgba(245,240,232,0.55)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                }}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Flashcards
              </Link>
              <button
                onClick={handleReset}
                disabled={resetMutation.isPending}
                title={confirmReset ? "Click again to confirm" : "Reset progress"}
                className="flex items-center gap-1.5 font-mono text-xs transition-all duration-200"
                style={{
                  padding: "8px 18px 8px 12px",
                  clipPath:
                    "polygon(0 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 0 100%)",
                  background: confirmReset
                    ? "rgba(239,68,68,0.12)"
                    : "rgba(255,255,255,0.03)",
                  border: `1px solid ${confirmReset ? "rgba(239,68,68,0.4)" : "rgba(255,255,255,0.08)"}`,
                  color: confirmReset ? "#ef4444" : "rgba(245,240,232,0.55)",
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {confirmReset ? "Confirm?" : "Reset"}
              </button>
            </div>
          </motion.div>

          {/* Docket progress bar */}
          <motion.div variants={fadeUp}>
            <div className="flex items-center justify-between mb-2">
              <div
                className="inline-flex items-center gap-2 px-3 py-1"
                style={{
                  background: `${color}0D`,
                  border: `1px solid ${color}25`,
                  clipPath:
                    "polygon(0 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 0 100%)",
                  paddingRight: "16px",
                }}
              >
                <div
                  className="w-1 h-1 rounded-full"
                  style={{ background: color, opacity: 0.7 }}
                />
                <span
                  className="font-mono text-[9px] uppercase tracking-[0.3em]"
                  style={{ color: `${color}80` }}
                >
                  Progress
                </span>
              </div>
              <span className="font-mono text-xs font-bold" style={{ color }}>
                {completed.toLocaleString()} / {total.toLocaleString()}
              </span>
            </div>

            <div
              className="relative h-2 overflow-hidden"
              style={{ background: "rgba(255,255,255,0.04)", borderRadius: 2 }}
            >
              {[25, 50, 75].map((t) => (
                <div
                  key={t}
                  className="absolute top-0 bottom-0 w-px bg-white/10"
                  style={{ left: `${t}%` }}
                />
              ))}
              <motion.div
                className="h-full"
                style={{
                  background: `linear-gradient(90deg, ${color}aa 0%, ${color} 80%, ${color}dd 100%)`,
                  borderRadius: 2,
                }}
                initial={{ width: 0 }}
                animate={{ width: `${percent}%` }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              />
            </div>
          </motion.div>
        </motion.div>

        {/* ── HORIZONTAL RULE ─────────────────────────────────────────────────── */}
        <motion.div
          className="flex items-center gap-4 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
        >
          <div
            className="h-px flex-1"
            style={{ background: `linear-gradient(90deg, ${color}30, transparent)` }}
          />
          <Scale className="w-3 h-3" style={{ color: `${color}30` }} />
          <div
            className="h-px flex-1"
            style={{ background: `linear-gradient(270deg, ${color}30, transparent)` }}
          />
        </motion.div>

        {/* ── TWO-PANEL LAYOUT ─────────────────────────────────────────────────── */}
        <div
          ref={containerRef}
          className="flex flex-col lg:flex-row relative" // relative is key
        >
          {/* ─── LEFT: Tree panel ─────────────────────────────────────────────── */}
          <motion.div
            className="w-full lg:flex-shrink-0"
            style={{
              width: window.innerWidth >= 1024 ? `${leftWidth}%` : "100%",
            }}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.18, duration: 0.5 }}
          >
            <div
              className="overflow-hidden flex flex-col lg:mr-3 mb-6 lg:mb-0" // added margin-right
              style={{
                background:
                  "linear-gradient(160deg, rgba(15,32,64,0.72) 0%, rgba(6,14,26,0.92) 100%)",
                backdropFilter: "blur(14px)",
                border: `1px solid ${color}18`,
                minHeight: "70vh",
                maxHeight: "80vh",
                clipPath:
                  "polygon(0 0, 100% 0, 100% calc(100% - 24px), calc(100% - 24px) 100%, 0 100%)",
              }}
            >
              {/* Panel header */}
              <div
                className="px-4 py-3 flex items-center gap-3 flex-shrink-0"
                style={{ borderBottom: `1px solid ${color}15` }}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: color, boxShadow: `0 0 6px ${color}` }}
                  />
                  <span
                    className="font-mono text-[10px] uppercase tracking-[0.25em] flex-1"
                    style={{ color: `${color}60` }}
                  >
                    Syllabus Tree
                  </span>
                </div>

                <div className="flex-1" />

                {/* Local filter input */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-cream/45" />
                  <input
                    ref={filterInputRef}
                    value={localFilter}
                    onChange={(e) => setLocalFilter(e.target.value)}
                    placeholder="Filter…"
                    className="pl-7 pr-7 py-1.5 text-cream/95 text-xs font-mono placeholder-cream/45 focus:outline-none w-28 transition-all focus:w-44"
                    style={{
                      background: "rgba(6,14,26,0.7)",
                      border: `1px solid ${localFilter ? color + "40" : "rgba(255,255,255,0.07)"}`,
                      borderRadius: 4,
                      caretColor: color,
                    }}
                  />
                  {localFilter && (
                    <button
                      onClick={() => setLocalFilter("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-cream/50 hover:text-cream/85"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Global search */}
                <button
                  onClick={openSearch}
                  title="Global search (⌘K)"
                  className="p-1.5 text-cream/45 hover:text-gold-400 transition-colors"
                  style={{ border: "1px solid transparent", borderRadius: 6 }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.borderColor = "rgba(201,168,76,0.2)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.borderColor = "transparent")
                  }
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Active filter banner */}
              <AnimatePresence>
                {localFilter.trim().length >= 1 && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    className="overflow-hidden flex-shrink-0"
                  >
                    <div
                      className="px-4 py-2 flex items-center gap-2 text-xs font-mono"
                      style={{
                        background: `${color}0C`,
                        borderBottom: `1px solid ${color}15`,
                      }}
                    >
                      <div
                        className="w-1 h-1 rounded-full flex-shrink-0"
                        style={{ background: color, opacity: 0.6 }}
                      />
                      <span style={{ color: `${color}90` }}>
                        "{localFilter}" — {filteredNodes.length} results
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Tree scroll area */}
              <div ref={treeScrollRef} className="flex-1 overflow-y-auto px-2 py-2">
                {isLoading ? (
                  <TreeSkeleton color={color} />
                ) : tree.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 gap-3">
                    <Scale className="w-8 h-8 text-cream/35" />
                    <p className="text-cream/50 font-mono text-sm">No matching topics</p>
                    <button
                      onClick={() => setLocalFilter("")}
                      className="text-gold-400/60 font-mono text-xs hover:text-gold-400 transition-colors"
                    >
                      Clear filter
                    </button>
                  </div>
                ) : (
                  tree.map((node) => (
                    <TreeNode
                      key={node._id}
                      node={node}
                      subjectSlug={slug}
                      subjectColor={color}
                    />
                  ))
                )}
              </div>

              {/* Panel footer */}
              <div
                className="flex items-center gap-3 px-4 py-2 flex-shrink-0"
                style={{ borderTop: `1px solid ${color}10` }}
              >
                <div
                  className="h-px flex-1"
                  style={{
                    background: `linear-gradient(90deg, ${color}20, transparent)`,
                  }}
                />
                <span className="text-cream/55 font-mono text-[9px] uppercase tracking-[0.3em]">
                  {total} topics
                </span>
                <div
                  className="h-px flex-1"
                  style={{
                    background: `linear-gradient(270deg, ${color}20, transparent)`,
                  }}
                />
              </div>
            </div>
          </motion.div>

          <div
            onMouseDown={startResizing}
            className="hidden lg:flex group absolute top-0 bottom-0 z-20 items-center justify-center cursor-col-resize"
            style={{ left: `calc(${leftWidth}% - 12px)`, width: "24px" }}
          >
            <div
              className={`h-full w-px transition-colors ${isResizing ? "bg-gold-400" : "bg-white/5 group-hover:bg-gold-400/40"}`}
            />
            <div className="absolute flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-1 h-1 rounded-full bg-gold-400/40" />
              ))}
            </div>
          </div>

          {/* ─── RIGHT: Charts + stats panel ─────────────────────────────────── */}
          <motion.div
            className="w-full lg:flex-1 min-w-0 flex flex-col gap-5 lg:ml-3" // w-full for mobile, flex-1 for desktop            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.22, duration: 0.5 }}
          >
            {/* Section breakdown chart */}
            <div
              className="flex-1"
              style={{
                background:
                  "linear-gradient(160deg, rgba(15,32,64,0.68) 0%, rgba(6,14,26,0.88) 100%)",
                backdropFilter: "blur(14px)",
                border: `1px solid ${color}18`,
                clipPath: "polygon(24px 0, 100% 0, 100% 100%, 0 100%, 0 24px)",
                padding: "24px",
              }}
            >
              {/* SVG corner accent */}
              <div className="relative">
                <svg
                  className="absolute -top-6 -left-6 pointer-events-none"
                  width="32"
                  height="32"
                  viewBox="0 0 32 32"
                >
                  <path
                    d="M32,0 L0,0 L0,32"
                    fill="none"
                    stroke={color}
                    strokeWidth="1"
                    strokeOpacity="0.2"
                  />
                </svg>
              </div>

              <div className="flex items-center gap-2 mb-1">
                <div
                  className="w-4 h-4 flex items-center justify-center flex-shrink-0"
                  style={{
                    background: `${color}12`,
                    border: `1px solid ${color}30`,
                    clipPath: "polygon(0 0, 75% 0, 100% 25%, 100% 100%, 25% 100%, 0 75%)",
                  }}
                >
                  <Scale className="w-2.5 h-2.5" style={{ color: `${color}80` }} />
                </div>
                <p
                  className="font-mono text-[12px] uppercase tracking-[0.25em]"
                  style={{ color: `${color}60` }}
                >
                  Section Breakdown
                </p>
              </div>
              <p className="text-cream/55 font-serif italic text-sm mb-5">
                Completed vs pending per top-level section
              </p>

              {isLoading ? (
                <div
                  className="h-64 rounded-sm animate-pulse"
                  style={{ background: "rgba(255,255,255,0.04)" }}
                />
              ) : (
                <TopicBarChart data={sectionStats} color={color} />
              )}

              {!isLoading && (
                <div className="flex items-center gap-5 mt-4">
                  <ExhibitLegend color={color} label="Done" />
                  <ExhibitLegend color="rgba(255,255,255,0.1)" label="Pending" />
                </div>
              )}
            </div>

            {/* Quick stats grid */}
            {!isLoading && (
              <div className="grid grid-cols-2 gap-3">
                <QuickStatCard
                  label="With notes"
                  value={rawNodes.filter((n) => n.notes?.trim()).length}
                  sub="annotated topics"
                  color={color}
                />
                <QuickStatCard
                  label="Remaining"
                  value={pending}
                  sub={`of ${total} topics`}
                  color={color}
                  highlight
                />
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function InlineStat({ label, value, color }) {
  return (
    <span className="flex items-center gap-1">
      <span className="text-cream/50 font-mono text-xs">{label}</span>
      <span className="font-mono text-sm font-bold" style={{ color }}>
        {value.toLocaleString()}
      </span>
    </span>
  );
}

function ActionButton({ onClick, title, color, children }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="flex items-center justify-center transition-all duration-200 text-cream/55 hover:text-cream/95"
      style={{
        width: 36,
        height: 36,
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
        clipPath: "polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = `${color}10`;
        e.currentTarget.style.borderColor = `${color}30`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "rgba(255,255,255,0.03)";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
      }}
    >
      {children}
    </button>
  );
}

function QuickStatCard({ label, value, sub, color, highlight = false }) {
  return (
    <div
      style={{
        background: highlight ? `${color}08` : "rgba(255,255,255,0.02)",
        border: `1px solid ${highlight ? color + "25" : "rgba(255,255,255,0.06)"}`,
        clipPath:
          "polygon(0 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%)",
        padding: "16px",
        backdropFilter: "blur(8px)",
      }}
    >
      <p className="text-cream/55 font-mono text-[10px] uppercase tracking-wider mb-1">
        {label}
      </p>
      <p className="font-display text-2xl font-bold" style={{ color }}>
        {typeof value === "number" ? value.toLocaleString() : value}
      </p>
      <p className="text-cream/45 font-mono text-[10px] mt-0.5">{sub}</p>
    </div>
  );
}

function ExhibitLegend({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <div
        className="w-2.5 h-2.5 flex-shrink-0"
        style={{
          background: color,
          clipPath: "polygon(0 0, 75% 0, 100% 25%, 100% 100%, 25% 100%, 0 75%)",
        }}
      />
      <span className="text-cream/50 font-mono text-[9px] uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}

function TreeSkeleton({ color }) {
  return (
    <div className="space-y-1.5 px-2 py-2">
      {[0, 1, 2, 0, 1, 2, 1, 0, 1].map((depth, i) => (
        <motion.div
          key={i}
          className="h-8 animate-pulse"
          style={{
            marginLeft: depth * 18,
            background: `${color}07`,
            borderRadius: 3,
            clipPath:
              i % 3 === 0
                ? "polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%)"
                : undefined,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.04 }}
        />
      ))}
    </div>
  );
}
