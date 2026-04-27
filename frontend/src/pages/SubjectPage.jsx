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
} from "lucide-react";
import toast from "react-hot-toast";
import { useSubjectTree } from "../hooks/useSyllabus";
import { useResetSubject } from "../hooks/useSyllabus";
import { useStudyStore } from "../store/studyStore";
import { hydrateTree, getSectionStats, filterTree } from "../utils/treeHydration";
import TreeNode from "../components/study/TreeNode";
import TopicBarChart from "../components/study/TopicBarChart";
import ProgressRing from "../components/study/ProgressRing";
import CommandPalette from "../components/study/CommandPalette";
import PageWrapper from "../components/PageWrapper";

export default function SubjectPage() {
  const { slug } = useParams();
  const { data, isLoading, error } = useSubjectTree(slug);
  const resetMutation = useResetSubject();
  const { setActiveSubject, expandAll, collapseAll, openSearch } = useStudyStore();

  const [localFilter, setLocalFilter] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const filterInputRef = useRef(null);
  const treeScrollRef = useRef(null);

  useEffect(() => {
    if (slug) setActiveSubject(slug);
  }, [slug, setActiveSubject]);

  const subject = data?.subject;
  const rawNodes = data?.nodes ?? [];

  // Derived data
  const filteredNodes = useMemo(
    () => (localFilter.trim().length >= 1 ? filterTree(rawNodes, localFilter) : rawNodes),
    [rawNodes, localFilter],
  );

  const tree = useMemo(() => hydrateTree(filteredNodes), [filteredNodes]);

  const sectionStats = useMemo(() => getSectionStats(rawNodes), [rawNodes]);

  const completed = rawNodes.filter((n) => n.completed).length;
  const total = rawNodes.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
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
    <div bgClassName="bg-navy-950">
      <CommandPalette />

      <div className="max-w-7xl mx-auto px-4 py-8 md:py-10">
        {/* ── Subject Header ── */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Back nav */}
          <Link
            to="/study"
            className="inline-flex items-center gap-1.5 text-cream/30 hover:text-cream/60 font-mono text-xs mb-5 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            All subjects
          </Link>

          <div className="flex flex-wrap items-start gap-6">
            {/* Progress ring + percent */}
            <ProgressRing percent={percent} color={color} size={88} strokeWidth={7}>
              <div className="text-center">
                <p className="font-display text-xl font-bold" style={{ color }}>
                  {percent}%
                </p>
              </div>
            </ProgressRing>

            {/* Subject info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Scale className="w-4 h-4" style={{ color: `${color}80` }} />
                <span
                  className="font-mono text-xs uppercase tracking-widest"
                  style={{ color: `${color}80` }}
                >
                  Subject Study
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-5xl text-cream font-bold leading-tight">
                {isLoading ? <span className="opacity-30">Loading…</span> : subject?.name}
              </h1>
              <div className="flex flex-wrap gap-3 mt-3">
                <Stat label="Total" value={total} color={color} />
                <Stat label="Done" value={completed} color="#34D399" />
                <Stat label="Left" value={pending} color="rgba(255,255,255,0.3)" />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => expandAll(rawNodes)}
                title="Expand all"
                className="p-2 rounded-lg border border-cream/10 text-cream/30 hover:text-cream/60 hover:border-cream/20 transition-all"
              >
                <ChevronsUpDown className="w-4 h-4" />
              </button>
              <button
                onClick={collapseAll}
                title="Collapse all"
                className="p-2 rounded-lg border border-cream/10 text-cream/30 hover:text-cream/60 hover:border-cream/20 transition-all"
              >
                <ChevronsDownUp className="w-4 h-4" />
              </button>
              <button
                onClick={handleReset}
                disabled={resetMutation.isPending}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border transition-all font-mono text-xs"
                style={{
                  borderColor: confirmReset ? "#ef4444" : "rgba(255,255,255,0.1)",
                  color: confirmReset ? "#ef4444" : "rgba(255,255,255,0.3)",
                  background: confirmReset ? "rgba(239,68,68,0.1)" : "transparent",
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {confirmReset ? "Confirm reset?" : "Reset"}
              </button>
            </div>
          </div>

          {/* Full progress bar */}
          <div className="mt-5">
            <div
              className="h-1.5 rounded-full overflow-hidden"
              style={{ background: "rgba(255,255,255,0.05)" }}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${color}, ${color}cc)` }}
                initial={{ width: 0 }}
                animate={{ width: `${percent}%` }}
                transition={{ duration: 1.2, ease: "easeOut" }}
              />
            </div>
          </div>
        </motion.div>

        {/* ── Two-panel layout ── */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* ─── Left: Tree panel ─── */}
          <motion.div
            className="lg:w-[42%] flex-shrink-0"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div
              className="rounded-2xl overflow-hidden flex flex-col"
              style={{
                background:
                  "linear-gradient(160deg, rgba(15,32,64,0.75) 0%, rgba(6,14,26,0.95) 100%)",
                border: `1px solid ${color}18`,
                minHeight: "70vh",
                maxHeight: "80vh",
              }}
            >
              {/* Panel header */}
              <div
                className="px-4 py-3 flex items-center gap-3 flex-shrink-0"
                style={{ borderBottom: `1px solid ${color}15` }}
              >
                <Scale className="w-4 h-4" style={{ color: `${color}60` }} />
                <span className="font-mono text-xs text-cream/40 uppercase tracking-widest flex-1">
                  Syllabus Tree
                </span>
                {/* Local filter input */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-cream/25" />
                  <input
                    ref={filterInputRef}
                    value={localFilter}
                    onChange={(e) => setLocalFilter(e.target.value)}
                    placeholder="Filter…"
                    className="pl-8 pr-7 py-1.5 rounded-lg text-cream/70 text-xs font-mono placeholder-cream/20 focus:outline-none w-32 transition-all focus:w-48"
                    style={{
                      background: "rgba(6,14,26,0.6)",
                      border: `1px solid ${localFilter ? color + "40" : "rgba(255,255,255,0.08)"}`,
                      caretColor: color,
                    }}
                  />
                  {localFilter && (
                    <button
                      onClick={() => setLocalFilter("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-cream/25 hover:text-cream/60"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Global search */}
                <button
                  onClick={openSearch}
                  title="Global search (⌘K)"
                  className="p-1.5 rounded-lg text-cream/25 hover:text-gold-400 transition-colors border border-transparent hover:border-gold-400/20"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Filter indicator */}
              <AnimatePresence>
                {localFilter.trim().length >= 1 && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div
                      className="px-4 py-2 flex items-center gap-2 text-xs font-mono"
                      style={{
                        background: `${color}10`,
                        borderBottom: `1px solid ${color}15`,
                      }}
                    >
                      <span style={{ color: `${color}90` }}>
                        Filter: "{localFilter}" — {filteredNodes.length} nodes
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
                    <Scale className="w-8 h-8 text-cream/10" />
                    <p className="text-cream/25 font-mono text-sm">No matching topics</p>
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
            </div>
          </motion.div>

          {/* ─── Right: Charts panel ─── */}
          <motion.div
            className="flex-1 min-w-0 flex flex-col gap-5"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
          >
            {/* Section breakdown chart */}
            <div
              className="rounded-2xl p-5 md:p-6 flex-1"
              style={{
                background:
                  "linear-gradient(160deg, rgba(15,32,64,0.7) 0%, rgba(6,14,26,0.92) 100%)",
                border: `1px solid ${color}18`,
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <Scale className="w-4 h-4" style={{ color: `${color}60` }} />
                <p className="font-mono text-xs text-cream/40 uppercase tracking-widest">
                  Section Breakdown
                </p>
              </div>
              <p className="text-cream/20 font-serif italic text-xs mb-5">
                Completed vs pending per top-level section
              </p>

              {isLoading ? (
                <div
                  className="h-64 rounded-xl animate-pulse"
                  style={{ background: "rgba(255,255,255,0.04)" }}
                />
              ) : (
                <TopicBarChart data={sectionStats} color={color} />
              )}

              {/* Mini legend */}
              {!isLoading && (
                <div className="flex items-center gap-5 mt-4">
                  <LegendDot color={color} label="Done" />
                  <LegendDot color="rgba(255,255,255,0.1)" label="Pending" />
                </div>
              )}
            </div>

            {/* Quick stats grid */}
            {!isLoading && (
              <div className="grid grid-cols-2 gap-4">
                <StatCard
                  label="Sections"
                  value={rawNodes.filter((n) => n.depth === 0).length}
                  color={color}
                  sub="top-level"
                />
                <StatCard
                  label="Deepest level"
                  value={Math.max(...rawNodes.map((n) => n.depth), 0)}
                  color={color}
                  sub="nesting depth"
                />
                <StatCard
                  label="With notes"
                  value={rawNodes.filter((n) => n.notes?.trim()).length}
                  color={color}
                  sub="annotated topics"
                />
                <StatCard
                  label="Remaining"
                  value={pending}
                  color={color}
                  sub={`of ${total} topics`}
                />
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Stat({ label, value, color }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-cream/25 font-mono text-xs">{label}:</span>
      <span className="font-mono text-sm font-bold" style={{ color }}>
        {value.toLocaleString()}
      </span>
    </div>
  );
}

function StatCard({ label, value, color, sub }) {
  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <p className="text-cream/30 font-mono text-xs mb-1">{label}</p>
      <p className="font-display text-2xl font-bold" style={{ color }}>
        {typeof value === "number" ? value.toLocaleString() : value}
      </p>
      <p className="text-cream/20 font-mono text-[10px] mt-0.5">{sub}</p>
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-2.5 h-2.5 rounded-sm" style={{ background: color }} />
      <span className="text-cream/25 font-mono text-xs">{label}</span>
    </div>
  );
}

function TreeSkeleton({ color }) {
  return (
    <div className="space-y-1 px-2 py-2">
      {[0, 1, 2, 0, 1, 2, 1, 0].map((depth, i) => (
        <div
          key={i}
          className="h-8 rounded-lg animate-pulse"
          style={{
            marginLeft: depth * 18,
            background: `${color}08`,
          }}
        />
      ))}
    </div>
  );
}
