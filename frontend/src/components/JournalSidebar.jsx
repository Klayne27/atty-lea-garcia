import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pin, Search, BookOpen, Loader2 } from "lucide-react";

const MOOD_COLORS = {
  reflective: "rgba(167,139,250,0.7)",
  grateful: "rgba(52,211,153,0.7)",
  determined: "rgba(201,168,76,0.7)",
  tired: "rgba(148,163,184,0.7)",
  excited: "rgba(251,191,36,0.7)",
  anxious: "rgba(248,113,113,0.7)",
  proud: "rgba(96,165,250,0.7)",
  "": "rgba(201,168,76,0.3)",
};

const fmt = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function JournalSidebar({
  entries,
  selectedId,
  onSelect,
  onNewEntry,
  isLoading,
  isError,
}) {
  const [query, setQuery] = useState("");

  const filtered = (entries ?? []).filter(
    (e) =>
      e.title.toLowerCase().includes(query.toLowerCase()) ||
      e.snippet.toLowerCase().includes(query.toLowerCase()),
  );

  const pinned = filtered.filter((e) => e.pinned);
  const unpinned = filtered.filter((e) => !e.pinned);

  return (
    <aside
      className="flex flex-col h-full overflow-hidden"
      style={{
        width: "300px",
        minWidth: "260px",
        maxWidth: "320px",
        flexShrink: 0,
        background:
          "linear-gradient(180deg, rgba(8,16,40,0.98) 0%, rgba(6,14,26,1) 100%)",
        borderRight: "1px solid rgba(201,168,76,0.12)",
      }}
    >
      {/* ── Header ─────────────────────────────────────────── */}
      <div
        className="flex-shrink-0 px-4 pt-5 pb-4"
        style={{ borderBottom: "1px solid rgba(201,168,76,0.1)" }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-gold-400" />
            <span className="font-display text-cream text-sm font-bold tracking-wider uppercase">
              Journal
            </span>
          </div>
          <motion.button
            onClick={onNewEntry}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-navy-950 transition-all"
            style={{ background: "linear-gradient(135deg, #C9A84C, #D4AF37)" }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
          >
            <Plus className="w-3.5 h-3.5" />
            New
          </motion.button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-cream/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search entries…"
            className="w-full rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-cream placeholder-cream/25 focus:outline-none"
            style={{
              background: "rgba(15,32,64,0.7)",
              border: "1px solid rgba(201,168,76,0.15)",
            }}
            onFocus={(e) => (e.target.style.borderColor = "rgba(201,168,76,0.4)")}
            onBlur={(e) => (e.target.style.borderColor = "rgba(201,168,76,0.15)")}
          />
        </div>
      </div>

      {/* ── List ───────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1">
        {isLoading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-5 h-5 text-gold-400 animate-spin" />
          </div>
        )}

        {isError && (
          <p className="text-center text-red-400/70 font-mono text-xs py-10 px-4">
            Failed to load entries. Check the access key.
          </p>
        )}

        {!isLoading && !isError && filtered.length === 0 && (
          <p className="text-center text-cream/25 font-serif italic text-sm py-12 px-4">
            {query
              ? "No entries match your search."
              : "No entries yet. Press New to begin."}
          </p>
        )}

        {/* Pinned group */}
        {pinned.length > 0 && (
          <div>
            <p className="text-cream/25 font-mono text-[10px] uppercase tracking-widest px-3 mb-1">
              Pinned
            </p>
            <EntryList entries={pinned} selectedId={selectedId} onSelect={onSelect} />
          </div>
        )}

        {/* All / unpinned */}
        {unpinned.length > 0 && (
          <div className={pinned.length > 0 ? "mt-3" : ""}>
            {pinned.length > 0 && (
              <p className="text-cream/25 font-mono text-[10px] uppercase tracking-widest px-3 mb-1">
                All Entries
              </p>
            )}
            <EntryList entries={unpinned} selectedId={selectedId} onSelect={onSelect} />
          </div>
        )}
      </div>

      {/* ── Footer count ───────────────────────────────────── */}
      {!isLoading && (entries ?? []).length > 0 && (
        <div
          className="flex-shrink-0 px-4 py-3 text-center"
          style={{ borderTop: "1px solid rgba(201,168,76,0.08)" }}
        >
          <p className="text-cream/20 font-mono text-[10px]">
            {(entries ?? []).length} entr{(entries ?? []).length === 1 ? "y" : "ies"}
          </p>
        </div>
      )}
    </aside>
  );
}

function EntryList({ entries, selectedId, onSelect }) {
  return (
    <AnimatePresence>
      {entries.map((entry, i) => (
        <EntryCard
          key={entry._id}
          entry={entry}
          isSelected={entry._id === selectedId}
          onSelect={onSelect}
          index={i}
        />
      ))}
    </AnimatePresence>
  );
}

function EntryCard({ entry, isSelected, onSelect, index }) {
  const accentColor = MOOD_COLORS[entry.mood] || MOOD_COLORS[""];

  return (
    <motion.button
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -8 }}
      transition={{ delay: index * 0.03 }}
      onClick={() => onSelect(entry._id)}
      className="w-full text-left rounded-xl px-3 py-3 transition-all group"
      style={{
        background: isSelected
          ? "linear-gradient(135deg, rgba(201,168,76,0.12) 0%, rgba(201,168,76,0.05) 100%)"
          : "transparent",
        border: `1px solid ${isSelected ? "rgba(201,168,76,0.3)" : "transparent"}`,
        borderLeft: `3px solid ${isSelected ? accentColor : "transparent"}`,
      }}
      onMouseEnter={(e) => {
        if (!isSelected) {
          e.currentTarget.style.background = "rgba(255,255,255,0.04)";
          e.currentTarget.style.borderLeftColor = accentColor;
        }
      }}
      onMouseLeave={(e) => {
        if (!isSelected) {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.borderLeftColor = "transparent";
        }
      }}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <p
          className="text-sm font-display font-bold leading-tight truncate flex-1"
          style={{ color: isSelected ? "#C9A84C" : "rgba(245,240,232,0.9)" }}
        >
          {entry.title}
        </p>
        {entry.pinned && (
          <Pin className="w-3 h-3 text-gold-400/50 flex-shrink-0 mt-0.5" />
        )}
      </div>

      {entry.snippet && (
        <p className="text-xs text-cream/40 font-serif italic leading-relaxed line-clamp-2 mb-2">
          {entry.snippet}
        </p>
      )}

      <div className="flex items-center justify-between">
        <p className="text-[10px] text-cream/25 font-mono">{fmt(entry.updatedAt)}</p>
        <div className="flex items-center gap-1.5">
          {entry.mood && (
            <span
              className="text-[9px] font-mono px-1.5 py-0.5 rounded"
              style={{
                background: accentColor.replace("0.7", "0.12"),
                color: accentColor.replace("0.7", "0.9"),
                border: `1px solid ${accentColor.replace("0.7", "0.3")}`,
              }}
            >
              {entry.mood}
            </span>
          )}
          {entry.imageCount > 0 && (
            <span className="text-[9px] text-cream/25 font-mono">
              {entry.imageCount} img
            </span>
          )}
        </div>
      </div>
    </motion.button>
  );
}
