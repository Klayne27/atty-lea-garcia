import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, ArrowRight, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useStudyStore } from "../../store/studyStore";
import { useSearch } from "../../hooks/useSyllabus";

// Subject color map — keep in sync with importSyllabus.js
const SUBJECT_COLORS = {
  "remedial-law": "#C9A84C",
  "criminal-law": "#C0666A",
  "labor-law": "#4A9B8E",
  "civil-law": "#5B7FA6",
  "commercial-law": "#7A9E6F",
  "political-law": "#C4874A",
};

const SUBJECT_LABELS = {
  "remedial-law": "Remedial",
  "criminal-law": "Criminal",
  "labor-law": "Labor",
  "civil-law": "Civil",
  "commercial-law": "Commercial",
  "political-law": "Political",
};

export default function CommandPalette() {
  const {
    searchOpen,
    closeSearch,
    setSearchQuery,
    searchQuery,
    expandAncestors,
    setHighlight,
  } = useStudyStore();

  const inputRef = useRef(null);
  const navigate = useNavigate();

  const { data: results = [], isFetching } = useSearch(searchQuery);

  // Focus input when palette opens
  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 80);
  }, [searchOpen]);

  // Global Cmd+K listener
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        useStudyStore.getState().openSearch();
      }
      if (e.key === "Escape") {
        useStudyStore.getState().closeSearch();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleSelect = (node) => {
    // Expand the node's ancestors in the tree so it's visible
    const pathIds = (node.path ?? []).map((p) => p.toString());
    expandAncestors(pathIds);

    // Navigate to the subject page
    navigate(`/study/${node.subjectSlug}`);

    // Highlight the specific node after navigation
    setTimeout(() => setHighlight(node._id.toString()), 200);

    closeSearch();
  };

  if (!searchOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black/65 backdrop-blur-sm"
          onClick={closeSearch}
        />

        {/* Panel */}
        <motion.div
          className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl shadow-2xl"
          style={{
            background:
              "linear-gradient(160deg, rgba(10,22,40,0.99) 0%, rgba(6,14,26,1) 100%)",
            border: "1px solid rgba(201,168,76,0.25)",
            boxShadow: "0 25px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(201,168,76,0.08)",
          }}
          initial={{ opacity: 0, y: -24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.97 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Top line */}
          <div
            className="absolute top-0 left-0 right-0 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(201,168,76,0.6) 50%, transparent)",
            }}
          />

          {/* Search input row */}
          <div
            className="flex items-center gap-3 px-5 py-4"
            style={{ borderBottom: "1px solid rgba(201,168,76,0.1)" }}
          >
            <Search
              className="w-5 h-5 flex-shrink-0"
              style={{ color: isFetching ? "#C9A84C" : "rgba(201,168,76,0.5)" }}
            />
            <input
              ref={inputRef}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics, sections, subtopics…"
              className="flex-1 bg-transparent text-cream text-base placeholder-cream/25 focus:outline-none font-serif"
              style={{ caretColor: "#C9A84C" }}
            />
            <div className="flex items-center gap-2">
              <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded border border-cream/10 text-cream/20 font-mono text-xs">
                esc
              </kbd>
              <button
                onClick={closeSearch}
                className="text-cream/20 hover:text-cream/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Results */}
          <div className="max-h-[420px] overflow-y-auto">
            {searchQuery.length < 2 ? (
              <div className="px-5 py-8 text-center">
                <p className="text-cream/20 font-mono text-sm">
                  Type at least 2 characters to search…
                </p>
                <p className="text-cream/10 font-mono text-xs mt-2">
                  Searches across all 6 subjects
                </p>
              </div>
            ) : results.length === 0 && !isFetching ? (
              <div className="px-5 py-8 text-center">
                <p className="text-cream/30 font-mono text-sm">
                  No results for "{searchQuery}"
                </p>
              </div>
            ) : (
              <div className="py-2">
                {results.map((node, i) => {
                  const color = SUBJECT_COLORS[node.subjectSlug] ?? "#C9A84C";
                  const subjectLabel =
                    SUBJECT_LABELS[node.subjectSlug] ?? node.subjectSlug;

                  return (
                    <motion.button
                      key={node._id}
                      onClick={() => handleSelect(node)}
                      className="w-full text-left px-5 py-3 flex items-start gap-3 group transition-all"
                      style={{
                        background: "transparent",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = "rgba(201,168,76,0.05)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "transparent")
                      }
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                    >
                      {/* Subject badge */}
                      <span
                        className="flex-shrink-0 mt-0.5 px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wide"
                        style={{
                          color,
                          background: `${color}18`,
                          border: `1px solid ${color}30`,
                        }}
                      >
                        {subjectLabel}
                      </span>

                      {/* Node info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 text-cream/30 text-xs font-mono mb-0.5">
                          <span>depth {node.depth}</span>
                          {node.label && (
                            <>
                              <ChevronRight className="w-3 h-3" />
                              <span style={{ color }}>{node.label}</span>
                            </>
                          )}
                        </div>
                        <p className="text-cream/80 text-sm font-serif truncate group-hover:text-cream transition-colors">
                          {node.title}
                        </p>
                      </div>

                      {/* Completed badge */}
                      <div className="flex items-center gap-2 flex-shrink-0 mt-0.5">
                        {node.completed && (
                          <span className="text-emerald-400 text-xs font-mono">✓</span>
                        )}
                        <ArrowRight className="w-3.5 h-3.5 text-cream/15 group-hover:text-gold-400 transition-colors" />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            className="px-5 py-2.5 flex items-center justify-between"
            style={{ borderTop: "1px solid rgba(201,168,76,0.07)" }}
          >
            <p className="text-cream/15 font-mono text-xs">
              {results.length > 0 &&
                `${results.length} result${results.length !== 1 ? "s" : ""}`}
            </p>
            <p className="text-cream/15 font-mono text-xs">
              <kbd className="border border-cream/10 rounded px-1">⌘K</kbd> to open
              anywhere
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
