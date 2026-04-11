import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gavel, CheckCircle2, Circle, Trash2, Plus } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import PageWrapper from "../components/PageWrapper";
import {
  useDocket,
  useAddDocketItem,
  useToggleDocketItem,
  useDeleteDocketItem,
  useLogInteraction,
} from "../hooks/useApi";

const PRIORITY_CONFIG = {
  URGENT: { color: "text-red-400 border-red-400/30 bg-red-400/10" },
  HIGH: { color: "text-orange-400 border-orange-400/30 bg-orange-400/10" },
  MEDIUM: { color: "text-gold-400 border-gold-400/30 bg-gold-400/10" },
  LOW: { color: "text-blue-400 border-blue-400/30 bg-blue-400/10" },
};

// ─── Shredder Exit Animation ──────────────────────────────────────────────────
// Renders 6 horizontal strips that each fall at staggered delays
const STRIP_COUNT = 6;

function ShredderItem({ children, onExitComplete }) {
  const [shredding, setShredding] = useState(false);

  return (
    <div className="relative overflow-hidden">
      {shredding
        ? // The shredder strips
          Array.from({ length: STRIP_COUNT }).map((_, i) => {
            const stripH = 100 / STRIP_COUNT;
            return (
              <motion.div
                key={i}
                className="absolute left-0 right-0"
                style={{
                  top: `${stripH * i}%`,
                  height: `${stripH}%`,
                  overflow: "hidden",
                }}
                initial={{ y: 0, opacity: 1, scaleX: 1 }}
                animate={{
                  y: 40 + i * 8,
                  opacity: 0,
                  scaleX: 0.96,
                  rotate: (i % 2 === 0 ? 1 : -1) * (i * 0.3),
                }}
                transition={{
                  duration: 0.38,
                  delay: i * 0.04,
                  ease: "easeIn",
                }}
                onAnimationComplete={i === STRIP_COUNT - 1 ? onExitComplete : undefined}
              >
                <div
                  style={{
                    transform: `translateY(-${stripH * i}%)`,
                    height: `${STRIP_COUNT * 100}%`,
                  }}
                >
                  {children}
                </div>
              </motion.div>
            );
          })
        : children}

      {/* Expose setter via render prop workaround */}
      <ShredTrigger onTrigger={() => setShredding(true)} />
    </div>
  );
}

// Context trick to pass shred trigger up to delete button
import { createContext, useContext, useRef } from "react";
// const ShredContext = createContext(null);
// function ShredTrigger({ onTrigger }) {
//   const ctx = useContext(ShredContext);

//   useEffect(() => {
//     if (ctx) {
//       ctx.current = onTrigger;
//     }
//     // Cleanup to prevent calling a trigger on an unmounted item
//     return () => {
//       if (ctx) ctx.current = null;
//     };
//   }, [ctx, onTrigger]);

//   return null;
// }

// Simplified: use a cleaner approach with Framer Motion exit variants
const shredVariants = {
  initial: { opacity: 1, height: "auto", scaleX: 1 },
  exit: {
    opacity: [1, 0.8, 0.4, 0],
    height: 0,
    scaleX: [1, 0.98, 0.95, 0.9],
    filter: ["blur(0px)", "blur(0px)", "blur(1px)", "blur(2px)"],
    transition: {
      duration: 0.48,
      ease: "easeIn",
      opacity: { times: [0, 0.3, 0.7, 1] },
    },
  },
};

// Strip-based shredder using clip-path per strip
function ShredderExit({ id, isShredding, children }) {
  return (
    <AnimatePresence mode="wait">
      {!isShredding ? (
        <motion.div
          key={`item-${id}`}
          initial={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0, overflow: "hidden" }}
          transition={{ duration: 0 }}
        >
          {children}
        </motion.div>
      ) : (
        // Staggered strips falling
        <div className="relative" style={{ height: 72, overflow: "hidden" }}>
          {Array.from({ length: STRIP_COUNT }).map((_, i) => {
            const pct = (i / STRIP_COUNT) * 100;
            const nextPct = ((i + 1) / STRIP_COUNT) * 100;
            return (
              <motion.div
                key={i}
                className="absolute inset-x-0"
                style={{
                  clipPath: `inset(${pct}% 0 ${100 - nextPct}% 0)`,
                  top: 0,
                  bottom: 0,
                }}
                initial={{ y: 0, opacity: 1, rotate: 0 }}
                animate={{
                  y: [0, 4, 60],
                  opacity: [1, 1, 0],
                  rotate: (i % 2 === 0 ? 1 : -1) * (i * 0.4 + 0.5),
                }}
                transition={{
                  duration: 0.42,
                  delay: i * 0.045,
                  ease: "easeIn",
                }}
              >
                {children}
              </motion.div>
            );
          })}
        </div>
      )}
    </AnimatePresence>
  );
}

export default function DocketPage() {
  const { data: docket, isLoading } = useDocket();
  const addItem = useAddDocketItem();
  const toggleItem = useToggleDocketItem();
  const deleteItem = useDeleteDocketItem();
  const logInteraction = useLogInteraction();

  const [newTitle, setNewTitle] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  // Track which item ids are currently being shredded
  const [shredding, setShredding] = useState(new Set());

  const completedCount = docket?.filter((d) => d.completed).length ?? 0;
  const totalCount = docket?.length ?? 0;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleToggle = (item) => {
    toggleItem.mutate(item.id);
    if (!item.completed) {
      logInteraction.mutate({
        type: "DOCKET_ITEM_COMPLETED",
        metadata: { title: item.title },
      });
    }
  };

  const handleDelete = (id) => {
    // Trigger shredder animation first, then delete from DB after strips fall
    setShredding((prev) => new Set([...prev, id]));
    setTimeout(
      () => {
        deleteItem.mutate(id);
      },
      STRIP_COUNT * 45 + 420,
    ); // wait for last strip to finish
  };

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addItem.mutate({ title: newTitle, priority });
    setNewTitle("");
  };

  return (
    <PageWrapper>
      <SectionHeader
        icon={Gavel}
        title="The Docket"
        sub="Active Cases &amp; Unresolved Business"
      />

      {/* Progress bar */}
      <motion.div
        className="mt-10 p-6 rounded-2xl border border-gold-400/20 glass-card"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex justify-between items-center mb-3">
          <span className="text-cream/40 text-sm font-mono uppercase tracking-wider">
            Case Progress
          </span>
          <span className="text-gold-400 font-mono text-sm font-bold">
            {completedCount} / {totalCount} resolved
          </span>
        </div>
        <div
          className="h-1.5 rounded-full bg-navy-700 overflow-hidden"
          style={{ background: "rgba(22,32,53,0.8)" }}
        >
          <motion.div
            className="h-full rounded-full bg-gold-400"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
        <p className="text-right text-xs text-cream/25 font-mono mt-1.5">
          {pct}% complete
        </p>
      </motion.div>

      {/* List */}
      <div className="mt-6 space-y-2.5">
        {isLoading ? (
          <p className="text-cream/40 text-center py-12 font-serif italic text-lg">
            Retrieving case files from the archive...
          </p>
        ) : (
          <AnimatePresence>
            {docket?.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: "hidden" }}
                transition={{ delay: i * 0.04, exit: { duration: 0.01 } }}
              >
                {shredding.has(item.id) ? (
                  /* ── Shredder strips ── */
                  <div
                    className="relative rounded-xl overflow-hidden"
                    style={{ height: 76 }}
                  >
                    {Array.from({ length: STRIP_COUNT }).map((_, si) => {
                      const pctTop = (si / STRIP_COUNT) * 100;
                      const pctBot = ((STRIP_COUNT - si - 1) / STRIP_COUNT) * 100;
                      return (
                        <motion.div
                          key={si}
                          className="absolute inset-x-0 top-0 bottom-0"
                          style={{ clipPath: `inset(${pctTop}% 0 ${pctBot}% 0)` }}
                          initial={{ y: 0, opacity: 1 }}
                          animate={{
                            y: 50 + si * 5,
                            opacity: 0,
                            rotate: (si % 2 === 0 ? 1 : -1) * (si * 0.5 + 0.5),
                          }}
                          transition={{ duration: 0.4, delay: si * 0.04, ease: "easeIn" }}
                        >
                          {/* Mirror the item card exactly */}
                          <div
                            className={`flex items-center gap-4 px-5 py-5 rounded-xl border border-gold-400/20 glass-card h-full`}
                          >
                            <Circle className="w-5 h-5 text-cream/30 flex-shrink-0" />
                            <p className="flex-1 text-cream/50 font-serif text-base line-through truncate">
                              {item.title}
                            </p>
                            <Trash2 className="w-4 h-4 text-red-400 flex-shrink-0" />
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  /* ── Normal item row ── */
                  <div
                    className={`group flex items-center gap-4 p-5 rounded-xl border transition-all ${
                      item.completed
                        ? "border-white/5 bg-white/[0.02] opacity-40"
                        : "border-gold-400/20 glass-card hover:border-gold-400/30"
                    }`}
                  >
                    <button onClick={() => handleToggle(item)} className="flex-shrink-0">
                      {item.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-gold-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-cream/30 hover:text-gold-400 transition-colors" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-base ${item.completed ? "line-through text-cream/30" : "text-cream font-serif"}`}
                      >
                        {item.title}
                      </p>
                      {item.caseNumber && (
                        <p className="text-xs text-cream/20 font-mono mt-0.5">
                          {item.caseNumber}
                        </p>
                      )}
                    </div>

                    {item.priority && (
                      <span
                        className={`flex-shrink-0 text-xs px-2.5 py-1 rounded border font-mono ${PRIORITY_CONFIG[item.priority]?.color}`}
                      >
                        {item.priority}
                      </span>
                    )}

                    <button
                      onClick={() => handleDelete(item.id)}
                      title="Shred this case"
                      className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-cream/30 hover:text-red-400 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Add new */}
      <motion.div
        className="mt-8 space-y-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex gap-2 flex-wrap">
          {Object.keys(PRIORITY_CONFIG).map((p) => (
            <button
              key={p}
              onClick={() => setPriority(p)}
              className={`text-sm px-3.5 py-1.5 rounded-lg border font-mono transition-all ${
                priority === p
                  ? PRIORITY_CONFIG[p].color
                  : "border-white/10 text-cream/30 hover:border-white/20 hover:text-cream/50"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="File a new motion..."
            className="flex-1 glass-card border border-gold-400/20 rounded-xl px-5 py-4 text-cream text-base placeholder-cream/30 focus:outline-none focus:border-gold-400/50 font-serif"
          />
          <button
            onClick={handleAdd}
            disabled={addItem.isPending || !newTitle.trim()}
            className="px-5 py-4 bg-gold-400 text-navy-950 rounded-xl font-bold hover:bg-gold-300 disabled:opacity-40 transition-colors flex items-center gap-2 text-base"
          >
            <Plus className="w-4 h-4" />
            File
          </button>
        </div>
      </motion.div>
    </PageWrapper>
  );
}
