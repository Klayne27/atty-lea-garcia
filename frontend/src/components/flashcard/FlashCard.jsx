import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Pencil, Trash2 } from "lucide-react";

/**
 * FlashCard
 *
 * 3-D flip card. Click anywhere on the card face to flip.
 * onEdit / onDelete are optional — omit them to hide controls.
 *
 * @param {object}   card         — { _id, front, back, nodeTitle }
 * @param {string}   color        — subject accent color
 * @param {boolean}  autoReset    — reset to front when card changes
 * @param {function} onEdit
 * @param {function} onDelete
 */
export default function FlashCard({ card, color, autoReset = true, onEdit, onDelete }) {
  const [flipped, setFlipped] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Reset to front when the card prop changes (navigating prev/next)
  const [lastId, setLastId] = useState(card?._id);
  if (autoReset && card?._id !== lastId) {
    setLastId(card?._id);
    setFlipped(false);
  }

  const handleDelete = (e) => {
    e.stopPropagation();
    if (!isDeleting) {
      setIsDeleting(true);
      return;
    }
    onDelete?.(card);
  };

  return (
    <div className="relative  mx-auto" style={{ perspective: "1200px" }}>
      {/* 3-D container */}
      <motion.div
        onClick={() => setFlipped((f) => !f)}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformStyle: "preserve-3d", cursor: "pointer" }}
        className="relative w-full"
      >
        {/* ── FRONT ──────────────────────────────────────────────────────── */}
        <Face
          color={color}
          side="front"
          label="TERM"
          content={card?.front ?? ""}
          nodeTitle={card?.nodeTitle}
          accentCorner="bottom-right"
        />

        {/* ── BACK ───────────────────────────────────────────────────────── */}
        <Face
          color={color}
          side="back"
          label="DEFINITION"
          content={card?.back ?? ""}
          nodeTitle={card?.nodeTitle}
          accentCorner="top-left"
        />
      </motion.div>

      {/* ── Controls (outside the 3-D container, won't flip) ────────────── */}
      <div className="flex items-center justify-between mt-3 px-1">
        {/* Flip hint */}
        <button
          onClick={() => setFlipped((f) => !f)}
          className="flex items-center gap-1.5 font-mono text-[10px] transition-colors"
          style={{ color: `${color}50` }}
          onMouseEnter={(e) => (e.currentTarget.style.color = color)}
          onMouseLeave={(e) => (e.currentTarget.style.color = `${color}50`)}
        >
          <RotateCcw className="w-3 h-3" />
          {flipped ? "show term" : "show definition"}
        </button>

        {/* Edit / Delete */}
        {(onEdit || onDelete) && (
          <div className="flex items-center gap-2">
            {onEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(card);
                }}
                className="p-1.5 rounded transition-colors text-cream/20 hover:text-cream/60"
                title="Edit card"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={handleDelete}
                className="p-1.5 rounded transition-colors"
                style={{ color: isDeleting ? "#ef4444" : "rgba(245,240,232,0.2)" }}
                title={isDeleting ? "Click again to confirm" : "Delete card"}
                onMouseLeave={() => setIsDeleting(false)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Face ─────────────────────────────────────────────────────────────────────
function Face({ color, side, label, content, nodeTitle, accentCorner }) {
  const isBack = side === "back";

  const clipPath = isBack
    ? "polygon(24px 0, 100% 0, 100% 100%, 0 100%, 0 24px)"
    : "polygon(0 0, 100% 0, 100% calc(100% - 24px), calc(100% - 24px) 100%, 0 100%)";

  return (
    <div
      className={`w-full ${isBack ? "absolute inset-0" : ""}`}
      style={{
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        transform: isBack ? "rotateY(180deg)" : undefined,
        minHeight: 350, // Increased from 220
      }}
    >
      <div
        className="relative w-full h-full flex flex-col"
        style={{
          background: isBack
            ? `linear-gradient(145deg, rgba(10,24,50,0.97) 0%, rgba(5,12,22,0.99) 100%)`
            : `linear-gradient(145deg, rgba(15,32,64,0.88) 0%, rgba(6,14,26,0.96) 100%)`,
          border: `1px solid ${color}${isBack ? "35" : "20"}`,
          clipPath,
          minHeight: 350, // Increased from 220
          padding: "40px 40px 32px", // Added more padding for the larger space
        }}
      >
        {/* Corner accent SVG */}

        {accentCorner === "bottom-right" && (
          <svg
            className="absolute bottom-0 right-0 pointer-events-none"
            width="32"
            height="32"
            viewBox="0 0 32 32"
          >
            <path
              d="M0,32 L32,32 L32,0"
              fill="none"
              stroke={color}
              strokeWidth="1"
              strokeOpacity="0.25"
            />
          </svg>
        )}

        {accentCorner === "top-left" && (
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
              strokeOpacity="0.25"
            />
          </svg>
        )}

        {/* Label */}
        <div className="flex items-center gap-2 mb-5">
          <div
            className="h-px flex-1"
            style={{ background: `linear-gradient(90deg, ${color}80, transparent)` }}
          />

          <span
            className="font-mono text-[9px] uppercase tracking-[0.35em]"
            style={{ color: `${color}80` }}
          >
            {label}
          </span>

          <div
            className="h-px flex-1"
            style={{ background: `linear-gradient(270deg, ${color}80, transparent)` }}
          />
        </div>

        {/* Content - UPDATED FOR INDENTATION AND WRAPPING */}
        <div className="flex-1 flex items-center justify-center overflow-hidden">
          <div
            className={`font-serif text-cream/90 leading-relaxed w-full`}
            style={{
              // This is the magic line:
              whiteSpace: "pre-wrap",
              // This ensures long words don't break the layout:
              wordBreak: "break-word",
              textAlign: content.includes("\n") ? "left" : "center",
              fontSize:
                content.length > 120
                  ? "1rem"
                  : content.length > 60
                    ? "1.2rem"
                    : "1.4rem",
            }}
          >
            {content}
          </div>
        </div>

        {/* Node breadcrumb — front face only */}
        {nodeTitle && (
          <p
            className="font-mono text-[10px] text-center mt-4"
            style={{ color: `${color}80` }}
          >
            {nodeTitle}
          </p>
        )}
      </div>
    </div>
  );
}