import { useState, useEffect, useRef, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, Link2, BookOpen, Plus, ChevronRight } from "lucide-react";
import { useSearch } from "../../hooks/useSyllabus";

const OVERLAY = { hidden: { opacity: 0 }, show: { opacity: 1 } };
const PANEL = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
  },
  exit: { opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.18 } },
};

/**
 * FlashcardCreator
 *
 * Open via:
 *   useStudyStore.getState().openFlashcardCreator()         — blank
 *   useStudyStore.getState().openFlashcardCreator(node)     — pre-linked
 */
export default function FlashcardCreator() {
  const { flashcardCreatorOpen, flashcardCreatorNode, closeFlashcardCreator } =
    useStudyStore();

  const [nodeQuery, setNodeQuery] = useState("");
  const [linkedNode, setLinkedNode] = useState(null);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [showNodeSearch, setShowNodeSearch] = useState(false);

  const searchInputRef = useRef(null);
  const frontRef = useRef(null);

  const createMutation = useCreateFlashcard();

  // ── Pre-link from NodeRow ──────────────────────────────────────────────────
  useEffect(() => {
    if (!flashcardCreatorOpen) return;

    if (flashcardCreatorNode) {
      setTimeout(() => {
        setLinkedNode(flashcardCreatorNode);
        setShowNodeSearch(false);
        setFront("");
        setBack("");
        setNodeQuery("");
        frontRef.current?.focus();
      }, 0);
    } else {
      setTimeout(() => {
        setLinkedNode(null);
        setShowNodeSearch(true);
        setFront("");
        setBack("");
        setNodeQuery("");
        searchInputRef.current?.focus();
      }, 0);
    }
  }, [flashcardCreatorOpen, flashcardCreatorNode]);

  // ── Search ────────────────────────────────────────────────────────────────
  const { data: searchResults = [], isFetching } = useSearch(nodeQuery, null);

  // ── Keyboard: Escape closes ───────────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape" && flashcardCreatorOpen) closeFlashcardCreator();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [flashcardCreatorOpen, closeFlashcardCreator]);

  const handleSelectNode = (node) => {
    setLinkedNode(node);
    setShowNodeSearch(false);
    setNodeQuery("");
    setTimeout(() => frontRef.current?.focus(), 100);
  };

  const handleSubmit = useCallback(() => {
    if (!linkedNode || !front.trim() || !back.trim()) return;

    createMutation.mutate(
      {
        front: front.trim(),
        back: back.trim(),
        nodeId: linkedNode._id.toString(),
        subjectId: linkedNode.subjectId?.toString(),
      },
      {
        onSuccess: () => {
          setFront("");
          setBack("");
          // Keep the linked node so the user can create another card for same topic
        },
      },
    );
  }, [linkedNode, front, back, createMutation]);

  // Ctrl/Cmd + Enter to submit
  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") handleSubmit();
  };

  const canSubmit = !!linkedNode && front.trim().length > 0 && back.trim().length > 0;
  const accentColor = "#C9A84C"; // gold-400

  return (
    <AnimatePresence>
      {flashcardCreatorOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50"
            style={{ background: "rgba(3,8,18,0.75)", backdropFilter: "blur(6px)" }}
            variants={OVERLAY}
            initial="hidden"
            animate="show"
            exit="hidden"
            onClick={closeFlashcardCreator}
          />

          {/* Panel */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              className="pointer-events-auto w-full max-w-lg"
              variants={PANEL}
              initial="hidden"
              animate="show"
              exit="exit"
            >
              <div
                className="relative" 
                style={{
                  background:
                    "linear-gradient(160deg, rgba(12,26,54,0.98) 0%, rgba(5,11,22,0.99) 100%)",
                  border: `1px solid ${accentColor}25`,
                  clipPath:
                    "polygon(0 0, calc(100% - 32px) 0, 100% 32px, 100% 100%, 32px 100%, 0 calc(100% - 32px))",
                  padding: "28px",
                }}
              >
                {/* Corner accents */}
                <svg
                  className="absolute top-0 right-0 pointer-events-none"
                  width="40"
                  height="40"
                  viewBox="0 0 40 40"
                >
                  <path
                    d="M0,0 L40,40"
                    fill="none"
                    stroke={accentColor}
                    strokeWidth="1"
                    strokeOpacity="0.2"
                  />
                </svg>
                <svg
                  className="absolute bottom-0 left-0 pointer-events-none"
                  width="40"
                  height="40"
                  viewBox="0 0 40 40"
                >
                  <path
                    d="M40,40 L0,0"
                    fill="none"
                    stroke={accentColor}
                    strokeWidth="1"
                    strokeOpacity="0.2"
                  />
                </svg>

                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-6 h-6 flex items-center justify-center flex-shrink-0"
                      style={{
                        background: `${accentColor}15`,
                        border: `1px solid ${accentColor}35`,
                        clipPath:
                          "polygon(0 0, 75% 0, 100% 25%, 100% 100%, 25% 100%, 0 75%)",
                      }}
                    >
                      <BookOpen className="w-3 h-3" style={{ color: accentColor }} />
                    </div>
                    <h2 className="font-display text-cream text-base font-bold">
                      New Flashcard
                    </h2>
                  </div>
                  <button
                    onClick={closeFlashcardCreator}
                    className="text-cream/20 hover:text-cream/60 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* ── Node linker ────────────────────────────────────────── */}
                <div className="mb-5">
                  <label className="block font-mono text-[10px] uppercase tracking-[0.25em] text-cream/30 mb-2">
                    Linked Topic
                  </label>

                  {linkedNode && !showNodeSearch ? (
                    <div
                      className="flex items-center justify-between gap-2 px-3 py-2.5 rounded"
                      style={{
                        background: `${accentColor}0C`,
                        border: `1px solid ${accentColor}35`,
                      }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Link2
                          className="w-3.5 h-3.5 flex-shrink-0"
                          style={{ color: accentColor }}
                        />
                        <span className="font-mono text-xs text-cream/80 truncate">
                          {linkedNode.title}
                        </span>
                      </div>
                      <button
                        onClick={() => setShowNodeSearch(true)}
                        className="font-mono text-[10px] flex-shrink-0 transition-colors"
                        style={{ color: `${accentColor}60` }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.color = `${accentColor}60`)
                        }
                      >
                        change
                      </button>
                    </div>
                  ) : (
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-cream/25 pointer-events-none" />
                      <input
                        ref={searchInputRef}
                        value={nodeQuery}
                        onChange={(e) => setNodeQuery(e.target.value)}
                        placeholder="Search syllabus topics…"
                        className="w-full pl-9 pr-4 py-2.5 font-mono text-sm text-cream/80 placeholder-cream/20 focus:outline-none rounded"
                        style={{
                          background: "rgba(6,14,26,0.8)",
                          border: `1px solid ${nodeQuery ? accentColor + "40" : "rgba(255,255,255,0.1)"}`,
                          caretColor: accentColor,
                          transition: "border-color 0.2s",
                        }}
                      />

                      {/* Search results dropdown */}
                      <AnimatePresence>
                        {nodeQuery.trim().length >= 2 && (
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.15 }}
                            className="absolute top-full left-0 right-0 mt-1 z-10 overflow-hidden rounded"
                            style={{
                              background: "rgba(5,11,22,0.98)",
                              border: "1px solid rgba(255,255,255,0.1)",
                              maxHeight: 220,
                              overflowY: "auto",
                            }}
                          >
                            {isFetching && (
                              <div className="px-4 py-3 font-mono text-xs text-cream/25">
                                Searching…
                              </div>
                            )}
                            {!isFetching && searchResults.length === 0 && (
                              <div className="px-4 py-3 font-mono text-xs text-cream/25">
                                No results
                              </div>
                            )}
                            {searchResults.map((node) => (
                              <button
                                key={node._id}
                                onClick={() => handleSelectNode(node)}
                                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition-colors group"
                                style={{
                                  borderBottom: "1px solid rgba(255,255,255,0.04)",
                                }}
                                onMouseEnter={(e) =>
                                  (e.currentTarget.style.background = `${accentColor}0C`)
                                }
                                onMouseLeave={(e) =>
                                  (e.currentTarget.style.background = "transparent")
                                }
                              >
                                <ChevronRight className="w-3 h-3 flex-shrink-0 text-cream/20 group-hover:text-cream/50 transition-colors" />
                                <div className="min-w-0 flex-1">
                                  <p className="font-mono text-xs text-cream/70 truncate group-hover:text-cream/90 transition-colors">
                                    {node.title}
                                  </p>
                                  {node.label && (
                                    <p
                                      className="font-mono text-[10px] mt-0.5"
                                      style={{ color: `${accentColor}70` }}
                                    >
                                      {node.label}
                                    </p>
                                  )}
                                </div>
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>

                {/* ── Front ──────────────────────────────────────────────── */}
                <Field
                  ref={frontRef}
                  label="Front — Term"
                  value={front}
                  onChange={(e) => setFront(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="e.g. Habeas Corpus"
                  color={accentColor}
                  rows={2}
                />

                <div className="my-4 flex items-center gap-3">
                  <div
                    className="h-px flex-1"
                    style={{ background: `rgba(255,255,255,0.05)` }}
                  />
                  <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-cream/15">
                    ⟷
                  </span>
                  <div
                    className="h-px flex-1"
                    style={{ background: `rgba(255,255,255,0.05)` }}
                  />
                </div>

                {/* ── Back ───────────────────────────────────────────────── */}
                <Field
                  label="Back — Definition"
                  value={back}
                  onChange={(e) => setBack(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="e.g. A writ requiring a person under arrest to be brought before a judge…"
                  color={accentColor}
                  rows={3}
                />

                {/* ── Actions ────────────────────────────────────────────── */}
                <div className="flex items-center justify-between mt-6">
                  <p className="font-mono text-[10px] text-cream/15">
                    {canSubmit ? "⌘↵ to save" : "fill all fields to save"}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={closeFlashcardCreator}
                      className="font-mono text-xs px-4 py-2 transition-colors text-cream/30 hover:text-cream/60"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={!canSubmit || createMutation.isPending}
                      className="flex items-center gap-1.5 font-mono text-xs px-5 py-2 transition-all duration-200"
                      style={{
                        background: canSubmit
                          ? `${accentColor}18`
                          : "rgba(255,255,255,0.03)",
                        border: `1px solid ${canSubmit ? accentColor + "45" : "rgba(255,255,255,0.07)"}`,
                        color: canSubmit ? accentColor : "rgba(245,240,232,0.2)",
                        clipPath:
                          "polygon(0 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 0 100%)",
                        paddingRight: 18,
                        cursor: canSubmit ? "pointer" : "not-allowed",
                      }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {createMutation.isPending ? "Saving…" : "Create Card"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Field ────────────────────────────────────────────────────────────────────
import { forwardRef } from "react";
import { useStudyStore } from "../../store/studyStore";
import { useCreateFlashcard } from "../../hooks/useFlashcard";
const Field = forwardRef(function Field(
  { label, value, onChange, onKeyDown, placeholder, color, rows = 2 },
  ref,
) {
  return (
    <div>
      <label className="block font-mono text-[10px] uppercase tracking-[0.25em] text-cream/30 mb-2">
        {label}
      </label>
      <textarea
        ref={ref}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        rows={rows}
        className="w-full px-3 py-2.5 font-serif text-sm text-cream/80 placeholder-cream/20 resize-none outline-none rounded transition-all"
        style={{
          background: "rgba(6,14,26,0.7)",
          border: `1px solid ${value ? color + "35" : "rgba(255,255,255,0.08)"}`,
          caretColor: color,
        }}
        onFocus={(e) => (e.target.style.borderColor = `${color}50`)}
        onBlur={(e) =>
          (e.target.style.borderColor = value ? `${color}35` : "rgba(255,255,255,0.08)")
        }
      />
    </div>
  );
});
