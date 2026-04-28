import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, FileText, Check } from "lucide-react";
import { useToggleNode, useUpdateNotes } from "../../hooks/useSyllabus";
import { useStudyStore } from "../../store/studyStore";

const INDENT_PX = 18; // px per depth level

/**
 * NodeRow
 *
 * @param {object}   node          — hydrated node (may have .children)
 * @param {boolean}  expanded      — is the subtree currently open?
 * @param {function} onToggleExpand
 * @param {boolean}  hasChildren
 * @param {string}   subjectSlug
 * @param {string}   subjectColor
 * @param {boolean}  isHighlighted — pulse animation from search nav
 */
export default function NodeRow({
  node,
  expanded,
  onToggleExpand,
  hasChildren,
  subjectSlug,
  subjectColor,
}) {
  const [showNotes, setShowNotes] = useState(false);
  const [notesValue, setNotesValue] = useState(node.notes ?? "");
  const [notesDirty, setNotesDirty] = useState(false);
  const debounceRef = useRef(null);
  const rowRef = useRef(null);

  const { highlightNodeId, clearHighlight } = useStudyStore();
  const isHighlighted = highlightNodeId === node._id.toString();

  const toggleMutation = useToggleNode();
  const notesMutation = useUpdateNotes();

  // Scroll into view when highlighted from search
  useEffect(() => {
    if (isHighlighted && rowRef.current) {
      rowRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [isHighlighted]);

  // Keep local notes in sync if server updates
  useEffect(() => {
    if (!notesDirty) setNotesValue(node.notes ?? "");
  }, [node.notes, notesDirty]);

  const handleCheck = (e) => {
    e.stopPropagation();
    toggleMutation.mutate({ nodeId: node._id.toString(), subjectSlug });
  };

  const handleNotesChange = useCallback(
    (e) => {
      const val = e.target.value;
      setNotesValue(val);
      setNotesDirty(true);

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        notesMutation.mutate({
          nodeId: node._id.toString(),
          notes: val,
          subjectSlug,
        });
        setNotesDirty(false);
      }, 800);
    },
    [node._id, subjectSlug, notesMutation],
  );

  // Visual depth rules
  const indentLeft = node.depth * INDENT_PX;
  const fontSize =
    node.depth === 0 ? "text-sm" : node.depth === 1 ? "text-sm" : "text-xs";
  const titleOpacity = node.completed ? "opacity-40 line-through" : "opacity-90";
  const rowBg = isHighlighted ? "rgba(201,168,76,0.08)" : "transparent";

  return (
    <div ref={rowRef}>
      <motion.div
        className="group relative flex items-start gap-0 transition-colors duration-200 rounded-lg"
        style={{ background: rowBg }}
        animate={
          isHighlighted
            ? { backgroundColor: ["rgba(201,168,76,0.15)", "rgba(201,168,76,0.08)"] }
            : {}
        }
        transition={{
          duration: 1.5,
          repeat: isHighlighted ? 2 : 0,
          repeatType: "reverse",
        }}
        onAnimationComplete={() => isHighlighted && clearHighlight()}
      >
        {/* Indent spacer */}
        <div style={{ width: indentLeft, flexShrink: 0 }} />

        {/* Expand chevron (or spacer) */}
        <button
          onClick={hasChildren ? onToggleExpand : undefined}
          className="flex-shrink-0 w-6 h-9 flex items-center justify-center"
          aria-label={expanded ? "Collapse" : "Expand"}
          tabIndex={hasChildren ? 0 : -1}
        >
          {hasChildren ? (
            <motion.div
              animate={{ rotate: expanded ? 90 : 0 }}
              transition={{ duration: 0.18 }}
            >
              <ChevronRight
                className="w-3.5 h-3.5"
                style={{ color: subjectColor, opacity: 0.6 }}
              />
            </motion.div>
          ) : (
            <div className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Checkbox — 44px touch target */}
        <button
          onClick={handleCheck}
          disabled={toggleMutation.isPending}
          className="flex-shrink-0 w-[44px] h-9 flex items-center justify-center"
          aria-label={node.completed ? "Mark incomplete" : "Mark complete"}
        >
          <div
            className="w-[18px] h-[18px] rounded-[4px] flex items-center justify-center transition-all duration-200 border"
            style={{
              background: node.completed ? subjectColor : "transparent",
              borderColor: node.completed ? subjectColor : "rgba(255,255,255,0.15)",
              boxShadow: node.completed ? `0 0 10px ${subjectColor}40` : "none",
            }}
          >
            {node.completed && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 25 }}
              >
                <Check className="w-3 h-3 text-white" strokeWidth={3} />
              </motion.div>
            )}
          </div>
        </button>

        {/* Label + Title */}
        <button
          onClick={hasChildren ? onToggleExpand : undefined}
          className={`flex-1 min-w-0 flex items-start gap-2 py-2 pr-3 text-left ${hasChildren ? "cursor-pointer" : "cursor-default"}`}
        >
          {node.label && (
            <span
              className="flex-shrink-0 font-mono text-[11px] font-bold pt-0.5 opacity-80"
              style={{ color: subjectColor }}
            >
              {node.label}
            </span>
          )}
          <span
            className={`font-serif ${fontSize} text-cream leading-snug transition-all ${titleOpacity}`}
          >
            {node.title}
          </span>
        </button>

        {/* Notes toggle — visible on hover */}
        <button
          onClick={() => setShowNotes((v) => !v)}
          className={`flex-shrink-0 w-8 h-9 flex items-center justify-center ${notesValue ? "opacity-100" : ""} opacity-0 group-hover:opacity-100 transition-opacity`}
          aria-label="Toggle notes"
        >
          <FileText
            className="w-3.5 h-3.5 transition-colors"
            style={{ color: notesValue ? subjectColor : "rgba(255,255,255,0.25)" }}
          />
        </button>
      </motion.div>

      {/* Notes textarea — inline */}
      <AnimatePresence>
        {showNotes && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div
              className="mx-4 mb-2 rounded-xl overflow-hidden"
              style={{ marginLeft: indentLeft + 70 }}
            >
              <textarea
                value={notesValue}
                onChange={handleNotesChange}
                placeholder="Add a note… auto-saved"
                rows={3}
                className="w-full rounded-xl px-3 py-2.5 text-cream/70 text-xs font-serif placeholder-cream/20 resize-none focus:outline-none transition-all"
                style={{
                  background: "rgba(6,14,26,0.6)",
                  border: `1px solid ${subjectColor}25`,
                }}
                onFocus={(e) => (e.target.style.borderColor = `${subjectColor}55`)}
                onBlur={(e) => (e.target.style.borderColor = `${subjectColor}25`)}
              />
              {notesDirty && (
                <p className="text-cream/20 font-mono text-[10px] px-1 pb-1">saving…</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
