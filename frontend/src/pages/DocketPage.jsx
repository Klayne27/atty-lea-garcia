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
} from "../hooks/useApi";
import { useLogInteraction } from "../hooks/useApi";

const PRIORITY_CONFIG = {
  URGENT: { color: "text-red-400 border-red-400/30 bg-red-400/10" },
  HIGH: { color: "text-orange-400 border-orange-400/30 bg-orange-400/10" },
  MEDIUM: { color: "text-gold-400 border-gold-400/30 bg-gold-400/10" },
  LOW: { color: "text-blue-400 border-blue-400/30 bg-blue-400/10" },
};

export default function DocketPage() {
  const { data: docket, isLoading } = useDocket();
  const addItem = useAddDocketItem();
  const toggleItem = useToggleDocketItem();
  const deleteItem = useDeleteDocketItem();
  const logInteraction = useLogInteraction();

  const [newTitle, setNewTitle] = useState("");
  const [priority, setPriority] = useState("MEDIUM");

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
        className="mt-10 p-6 rounded-2xl border border-gold-400/20 bg-navy-800/60"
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
        <div className="h-1.5 rounded-full bg-navy-700 overflow-hidden">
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
                exit={{ opacity: 0, x: 20, height: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`group flex items-center gap-4 p-5 rounded-xl border transition-all ${
                  item.completed
                    ? "border-white/05 bg-white/02 opacity-40"
                    : "border-gold-400/20 bg-navy-800/70 hover:border-gold-400/30 hover:bg-navy-800"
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
                    className={`text-base ${
                      item.completed
                        ? "line-through text-cream/30"
                        : "text-cream font-serif"
                    }`}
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
                    className={`flex-shrink-0 text-xs px-2.5 py-1 rounded border font-mono ${
                      PRIORITY_CONFIG[item.priority]?.color
                    }`}
                  >
                    {item.priority}
                  </span>
                )}

                <button
                  onClick={() => deleteItem.mutate(item.id)}
                  className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-cream/30 hover:text-red-400 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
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
        {/* Priority selector */}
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
            className="flex-1 bg-navy-800 border border-gold-400/20 rounded-xl px-5 py-4 text-cream text-base placeholder-cream/30 focus:outline-none focus:border-gold-400/50 font-serif"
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
