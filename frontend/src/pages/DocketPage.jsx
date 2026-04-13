import { useState } from "react";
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
  URGENT: {
    pill: "text-red-400 border-red-400/30 bg-red-400/10",
    strip: "rgba(248,113,113,0.75)",
  },
  HIGH: {
    pill: "text-orange-400 border-orange-400/30 bg-orange-400/10",
    strip: "rgba(251,146,60,0.75)",
  },
  MEDIUM: {
    pill: "text-gold-400 border-gold-400/30 bg-gold-400/10",
    strip: "rgba(201,168,76,0.75)",
  },
  LOW: {
    pill: "text-blue-400 border-blue-400/30 bg-blue-400/10",
    strip: "rgba(96,165,250,0.75)",
  },
};

const STRIP_COUNT = 6;

// ─── Shared card style ─────────────────────────────────────────────────────────
const cardGrad = (completed) =>
  completed
    ? "rgba(6,14,26,0.45)"
    : "linear-gradient(135deg, rgba(15,32,64,0.88) 0%, rgba(8,16,40,0.94) 100%)";

export default function DocketPage() {
  const { data: docket, isLoading } = useDocket();
  const addItem = useAddDocketItem();
  const toggleItem = useToggleDocketItem();
  const deleteItem = useDeleteDocketItem();
  const logInteraction = useLogInteraction();

  const [newTitle, setNewTitle] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [shredding, setShredding] = useState(new Set());

  const completedCount = docket?.filter((d) => d.completed).length ?? 0;
  const totalCount = docket?.length ?? 0;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleToggle = (item) => {
    toggleItem.mutate(item.id);
    if (!item.completed)
      logInteraction.mutate({
        type: "DOCKET_ITEM_COMPLETED",
        metadata: { title: item.title },
      });
  };

  const handleDelete = (id) => {
    setShredding((prev) => new Set([...prev, id]));
    setTimeout(() => deleteItem.mutate(id), STRIP_COUNT * 45 + 440);
  };

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addItem.mutate({ title: newTitle, priority });
    setNewTitle("");
  };

  return (
    <PageWrapper bgClassName="bg-navy-950" background={
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 90% 55% at 85% 5%, rgba(15,32,64,0.95) 0%, transparent 65%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 50% 50% at 5% 95%, rgba(201,168,76,0.05) 0%, transparent 55%)",
          }}
        />
        {[12, 32, 68, 88].map((x) => (
          <div
            key={x}
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${x}%`,
              width: "1px",
              background:
                "linear-gradient(to bottom, transparent, rgba(201,168,76,0.05) 25%, rgba(201,168,76,0.05) 75%, transparent)",
            }}
          />
        ))}
      </div>
    }
>
      <SectionHeader
        icon={Gavel}
        title="The Docket"
        sub="Active Cases & Unresolved Business"
      />

      {/* ── Progress card ── */}
      <motion.div
        className="mt-10 p-6 rounded-2xl relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, rgba(15,32,64,0.95) 0%, rgba(6,14,26,0.98) 100%)",
          border: "1px solid rgba(201,168,76,0.2)",
        }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "1px",
            background:
              "linear-gradient(90deg, transparent, rgba(201,168,76,0.55) 50%, transparent)",
          }}
        />
        <div className="flex justify-between items-center mb-3">
          <span className="text-cream/40 text-sm font-mono uppercase tracking-wider">
            Case Progress
          </span>
          <span className="text-gold-400 font-mono text-sm font-bold">
            {completedCount} / {totalCount} resolved
          </span>
        </div>
        <div
          className="h-1.5 rounded-full overflow-hidden"
          style={{ background: "rgba(6,14,26,0.8)" }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #C9A84C 0%, #D4AF37 100%)" }}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
        <p className="text-right text-xs text-cream/25 font-mono mt-1.5">
          {pct}% complete
        </p>
      </motion.div>

      {/* ── List ── */}
      <div className="mt-5 space-y-2">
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
                exit={{ opacity: 0, height: 0, overflow: "hidden" }}
                transition={{ delay: i * 0.04 }}
              >
                {shredding.has(item.id) ? (
                  <div
                    className="relative rounded-xl overflow-hidden"
                    style={{ height: 76 }}
                  >
                    {Array.from({ length: STRIP_COUNT }).map((_, si) => (
                      <motion.div
                        key={si}
                        className="absolute inset-x-0 top-0 bottom-0"
                        style={{
                          clipPath: `inset(${(si / STRIP_COUNT) * 100}% 0 ${((STRIP_COUNT - si - 1) / STRIP_COUNT) * 100}% 0)`,
                        }}
                        initial={{ y: 0, opacity: 1 }}
                        animate={{
                          y: 50 + si * 5,
                          opacity: 0,
                          rotate: (si % 2 === 0 ? 1 : -1) * (si * 0.5 + 0.5),
                        }}
                        transition={{ duration: 0.4, delay: si * 0.04, ease: "easeIn" }}
                      >
                        <div
                          className="flex items-center gap-4 px-5 h-full rounded-xl"
                          style={{
                            background: cardGrad(false),
                            border: "1px solid rgba(201,168,76,0.15)",
                          }}
                        >
                          <Circle className="w-5 h-5 text-cream/30 flex-shrink-0" />
                          <p className="flex-1 text-cream/50 font-serif text-base line-through truncate">
                            {item.title}
                          </p>
                          <Trash2 className="w-4 h-4 text-red-400 flex-shrink-0" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div
                    className="group flex items-center gap-4 p-5 rounded-xl transition-all"
                    style={{
                      background: cardGrad(item.completed),
                      border: `1px solid ${item.completed ? "rgba(255,255,255,0.06)" : "rgba(201,168,76,0.16)"}`,
                      opacity: item.completed ? 0.45 : 1,
                    }}
                  >
                    <button onClick={() => handleToggle(item)} className="flex-shrink-0">
                      {item.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-gold-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-cream/25 hover:text-gold-400 transition-colors" />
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
                        className={`flex-shrink-0 text-xs px-2.5 py-1 rounded border font-mono ${PRIORITY_CONFIG[item.priority].pill}`}
                      >
                        {item.priority}
                      </span>
                    )}
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-cream/25 hover:text-red-400 transition-all"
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

      {/* ── Add new ── */}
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
                  ? PRIORITY_CONFIG[p].pill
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
            className="flex-1 rounded-xl px-5 py-4 text-cream text-base placeholder-cream/25 focus:outline-none font-serif transition-all"
            style={{
              background: "rgba(15,32,64,0.85)",
              border: "1px solid rgba(201,168,76,0.2)",
            }}
            onFocus={(e) => (e.target.style.borderColor = "rgba(201,168,76,0.5)")}
            onBlur={(e) => (e.target.style.borderColor = "rgba(201,168,76,0.2)")}
          />
          <button
            onClick={handleAdd}
            disabled={addItem.isPending || !newTitle.trim()}
            className="px-5 py-4 rounded-xl font-bold disabled:opacity-40 flex items-center gap-2 text-base text-navy-950 transition-all hover:brightness-110 active:scale-95"
            style={{ background: "linear-gradient(135deg, #C9A84C 0%, #D4AF37 100%)" }}
          >
            <Plus className="w-4 h-4" />
            File
          </button>
        </div>
      </motion.div>
    </PageWrapper>
  );
}
