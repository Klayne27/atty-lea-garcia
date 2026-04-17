import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pin, Search, BookOpen, Loader2, LogOut, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const MOOD_COLORS = {
  determined: "rgba(223, 131, 26, 0.7)",
  ambitious: "rgba(190, 155, 123, 0.7)",
  overwhelmed: "rgba(127, 29, 29, 0.7)",
  reflective: "rgba(167, 139, 250, 0.7)",
  grateful: "rgba(52, 211, 153, 0.7)",
  anxious: "rgba(248, 113, 113, 0.7)",
  tired: "rgba(148, 163, 184, 0.7)",
  excited: "rgba(251, 191, 36, 0.7)",
  proud: "rgba(96, 165, 250, 0.7)",
  social: "rgba(244, 114, 182, 0.7)",
  serene: "rgba(165, 180, 252, 0.7)",
  "": "rgba(255, 255, 255, 0.7)",
};

const MOOD_OPTIONS = [
  { value: "", label: "All moods" },
  { value: "ambitious", label: "Ambitious" },
  { value: "determined", label: "Determined" },
  { value: "overwhelmed", label: "Overwhelmed" },
  { value: "reflective", label: "Reflective" },
  { value: "grateful", label: "Grateful" },
  { value: "anxious", label: "Anxious" },
  { value: "social", label: "Social" },
  { value: "serene", label: "Serene" },
  { value: "tired", label: "Tired" },
  { value: "proud", label: "Proud" },
  { value: "excited", label: "Excited" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "az", label: "A → Z" },
  { value: "za", label: "Z → A" },
];

const fmt = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const selectStyle = {
  background: "rgba(15,32,64,0.7)",
  border: "1px solid rgba(201,168,76,0.15)",
  borderRadius: "8px",
  color: "rgba(245,240,232,0.5)",
  fontSize: "10px",
  padding: "5px 8px",
  fontFamily: "monospace",
  letterSpacing: "0.04em",
  appearance: "none",
  WebkitAppearance: "none",
  cursor: "pointer",
  flex: 1,
  textTransform: "uppercase",
  outline: "none",
};

export default function JournalSidebar({
  entries,
  selectedId,
  onSelect,
  onNewEntry,
  isLoading,
  isError,
  width,
}) {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [moodFilter, setMoodFilter] = useState("");
  const navigate = useNavigate();

  // 1. Search
  let filtered = (entries ?? []).filter(
    (e) =>
      e.title.toLowerCase().includes(query.toLowerCase()) ||
      e.snippet.toLowerCase().includes(query.toLowerCase()),
  );

  // 2. Mood filter
  if (moodFilter) {
    filtered = filtered.filter((e) => e.mood === moodFilter);
  }

  // 3. Sort (pinned entries are always separated after, so sort within each group)
  const sortFn = (a, b) => {
    if (sortBy === "newest") return new Date(b.updatedAt) - new Date(a.updatedAt);
    if (sortBy === "oldest") return new Date(a.updatedAt) - new Date(b.updatedAt);
    if (sortBy === "az") return a.title.localeCompare(b.title);
    if (sortBy === "za") return b.title.localeCompare(a.title);
    return 0;
  };

  const pinned = filtered.filter((e) => e.pinned).sort(sortFn);
  const unpinned = filtered.filter((e) => !e.pinned).sort(sortFn);

  const isWide = width > 450;
  const isWidest = width >= 900;

  const activeMoodLabel = MOOD_OPTIONS.find((m) => m.value === moodFilter)?.label;

  return (
    <aside
      className="flex flex-col h-full overflow-hidden"
      style={{
        width: `${width}px`,
        flexShrink: 0,
        background:
          "linear-gradient(180deg, rgba(8,16,40,0.98) 0%, rgba(6,14,26,1) 100%)",
        borderRight: "1px solid rgba(201,168,76,0.12)",
      }}
    >
      {/* ── Header ─────────────────────────────────────────── */}
      <div
        className="flex-shrink-0 px-4 pt-5 pb-4 space-y-3"
        style={{ borderBottom: "1px solid rgba(201,168,76,0.1)" }}
      >
        {/* Title + New button */}
        <div className="flex items-center justify-between">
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
            className="w-full rounded-lg pl-9 pr-3 py-2 text-sm font-mono text-cream placeholder-cream/25 focus:outline-none"
            style={{
              background: "rgba(15,32,64,0.7)",
              border: "1px solid rgba(201,168,76,0.15)",
            }}
          />
        </div>

        {/* Sort + Filter row */}
        <div className="flex gap-2">
          {/* Sort select */}
          <div className="relative flex-1">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={selectStyle}
              className="w-full"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  ↕ {o.label}
                </option>
              ))}
            </select>
          </div>

          {/* Mood filter select */}
          <div className="relative flex-1">
            <select
              value={moodFilter}
              onChange={(e) => setMoodFilter(e.target.value)}
              style={{
                ...selectStyle,
                // color: moodFilter
                //   ? MOOD_COLORS[moodFilter].replace("0.7", "1")
                //   : "rgba(245,240,232,0.5)",
                borderColor: moodFilter
                  ? MOOD_COLORS[moodFilter].replace("0.7", "0.45")
                  : "rgba(201,168,76,0.15)",
              }}
              className="w-full"
            >
              {MOOD_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.value ? "◉" : "◎"} {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active mood filter chip */}
        <AnimatePresence>
          {moodFilter && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="flex items-center gap-1.5 pt-1">
                <div
                  className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-mono uppercase tracking-wider"
                  style={{
                    background: MOOD_COLORS[moodFilter].replace("0.7", "0.12"),
                    border: `1px solid ${MOOD_COLORS[moodFilter].replace("0.7", "0.35")}`,
                    color: MOOD_COLORS[moodFilter].replace("0.7", "1"),
                  }}
                >
                  <div
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: MOOD_COLORS[moodFilter] }}
                  />
                  {activeMoodLabel}
                  <button
                    onClick={() => setMoodFilter("")}
                    className="ml-0.5 hover:opacity-70 transition-opacity"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
                <span className="text-cream/25 font-mono text-[10px]">
                  {filtered.length} entr{filtered.length === 1 ? "y" : "ies"}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── List/Grid Container ────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-3 py-4 custom-scrollbar">
        {isLoading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-5 h-5 text-gold-400 animate-spin" />
          </div>
        )}

        {/* Empty state for filters */}
        {!isLoading && filtered.length === 0 && (entries ?? []).length > 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <p className="text-cream/25 font-mono text-xs text-center">
              No entries match your filters.
            </p>
            <button
              onClick={() => { setQuery(""); setMoodFilter(""); }}
              className="text-gold-400/50 hover:text-gold-400 font-mono text-xs transition-colors underline underline-offset-2"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Pinned group */}
        {pinned.length > 0 && (
          <div className="mb-6">
            <p className="text-gold-400/40 font-mono text-[10px] uppercase tracking-[0.2em] px-1 mb-3">
              Pinned
            </p>
            <EntryList
              entries={pinned}
              selectedId={selectedId}
              onSelect={onSelect}
              isWide={isWide}
              isWidest={isWidest}
            />
          </div>
        )}

        {/* Unpinned group */}
        {unpinned.length > 0 && (
          <div>
            <p className="text-cream/20 font-mono text-sm uppercase tracking-[0.2em] px-1 mb-3">
              Journal Entries
            </p>
            <EntryList
              entries={unpinned}
              selectedId={selectedId}
              onSelect={onSelect}
              isWide={isWide}
              isWidest={isWidest}
            />
          </div>
        )}
      </div>

      {/* Footer */}
      {!isLoading && (entries ?? []).length > 0 && !moodFilter && (
        <div
          className="flex-shrink-0 px-4 py-2 text-center"
          style={{ borderTop: "1px solid rgba(201,168,76,0.08)" }}
        >
          <p className="text-cream/20 font-mono text-sm">
            {(entries ?? []).length} entr{(entries ?? []).length === 1 ? "y" : "ies"}
          </p>
        </div>
      )}

      <div className="mt-auto p-4 border-t border-gold-400/10">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 w-full px-3 py-2 text-cream/40 hover:text-gold-400 hover:bg-gold-400/5 rounded-lg transition-all font-mono text-sm uppercase tracking-tighter"
        >
          <LogOut className="w-3.5 h-3.5" />
          Leave Journal
        </button>
      </div>
    </aside>
  );
}

// EntryList and EntryCard stay exactly the same as before
function EntryList({ entries, selectedId, onSelect, isWide, isWidest }) {
  return (
    <div
      className={`grid gap-3 relative ${isWidest ? "grid-cols-3" : isWide ? "grid-cols-2" : "grid-cols-1"}`}
    >
      <AnimatePresence mode="popLayout">
        {entries.map((entry) => (
          <EntryCard
            key={entry._id}
            entry={entry}
            isSelected={entry._id === selectedId}
            onSelect={onSelect}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

// ... rest of EntryCard unchanged

function EntryCard({ entry, isSelected, onSelect }) {
  const accentColor = MOOD_COLORS[entry.mood] || MOOD_COLORS[""];
  const softHighlight = accentColor.replace("0.7", "0.12");
  const faintHighlight = accentColor.replace("0.7", "0.04");

  const withOpacity = (rgba, alpha) =>
    rgba.replace(/rgba\(([^)]+),[^)]+\)/, `rgba($1, ${alpha})`);

  // Logic to determine what to show in the body
  const hasImages = entry.images && entry.images.length > 0;
  const displayImages = hasImages ? entry.images.slice(0, 4) : [];

  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 35,
        layout: { duration: 0.3 },
      }}
      onClick={() => onSelect(entry._id)}
      className="relative flex flex-col text-left rounded-xl p-4 transition-colors group overflow-hidden aspect-square"
      style={{
        background: isSelected
          ? `linear-gradient(135deg, ${softHighlight} 0%, ${faintHighlight} 100%)`
          : "rgba(255,255,255,0.02)",
        border: `1px solid ${isSelected ? accentColor : "rgba(255,255,255,0.05)"}`,
        boxShadow: isSelected
          ? `0 10px 20px -10px ${accentColor.replace("0.7", "0.3")}`
          : "none",
      }}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-2">
        <p className="text-[10px] text-cream/40 font-mono">{fmt(entry.updatedAt)}</p>
        {entry.pinned && (
          <Pin
            className="w-3 h-3 flex-shrink-0"
            style={{ color: isSelected ? accentColor : "rgba(201,168,76,0.5)" }}
          />
        )}
      </div>

      {/* Title */}
      <p
        className="text-lg font-display font-bold leading-tight line-clamp-1 mb-2 break-words"
        style={{
          color: isSelected ? accentColor.replace("0.7", "1") : "rgba(245,240,232,0.9)",
        }}
      >
        {entry.title}
      </p>

      {/* Dynamic Content Section */}
      {/* Dynamic Content Section */}
      <div className="flex-1 overflow-hidden min-h-0 mb-2">
        {hasImages ? (
          /* 2-column Grid with Dynamic Spanning */
          <div className="grid grid-cols-2 gap-1.5 h-full w-full">
            {displayImages.map((img, idx) => {
              // Logic for spanning:
              // 1. If only 1 image exists, it spans 2 columns.
              // 2. If 3 images exist and this is the 3rd (idx === 2), it spans 2 columns.
              const isSpanning =
                displayImages.length === 1 || (displayImages.length === 3 && idx === 2);

              return (
                <div
                  key={img.publicId}
                  className={`relative h-full w-full overflow-hidden rounded-md bg-navy-900/50 ${
                    isSpanning ? "col-span-2" : "col-span-1"
                  }`}
                >
                  <img
                    src={img.url}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                  />

                  {/* Overlay for +X more images (only shows on the 4th slot) */}
                  {idx === 3 && entry.images.length > 4 && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <span className="text-[10px] font-bold text-white font-mono">
                        +{entry.images.length - 4}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Text Snippet Fallback */
          entry.snippet && (
            <p className="text-cream/30 text-sm font-serif italic leading-relaxed line-clamp-4 whitespace-pre-wrap break-words">
              {entry.snippet}
            </p>
          )
        )}
      </div>

      {/* Footer */}
      <div
        className="flex-shrink-0 flex items-center justify-between mt-auto pt-2 border-t"
        style={{
          borderColor: isSelected ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.05)",
        }}
      >
        <div
          className="flex items-center gap-1.5 border rounded-md px-2 py-1"
          style={{
            borderColor: isSelected ? accentColor : "rgba(255,255,255,0.1)",
            background: withOpacity(accentColor, isSelected ? 0.15 : 0.05),
          }}
        >
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: accentColor }} />
          <span className="text-[9px] font-mono text-cream/40 uppercase tracking-tighter">
            {entry.mood || "Clear mood"}
          </span>
        </div>

        {entry.images?.length > 0 && (
          <span className="text-[9px] text-cream/20 font-mono italic">
            {entry.images.length} {entry.images.length === 1 ? "image" : "images"}
          </span>
        )}
      </div>
    </motion.button>
  );
}