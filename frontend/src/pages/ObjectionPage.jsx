import { useState } from "react";
import { motion } from "framer-motion";
import { Volume2, Zap } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import PageWrapper from "../components/PageWrapper";
import { useUIStore } from "../store/store";
import { useLogInteraction } from "../hooks/useApi";
import { OBJECTIONS } from "../utils/constants";

export default function ObjectionPage() {
  const { incrementObjection } = useUIStore();
  const logInteraction = useLogInteraction();

  const [lastClicked, setLastClicked] = useState(null);
  const [clickCounts, setClickCounts] = useState({});

  const totalClicks = Object.values(clickCounts).reduce((a, b) => a + b, 0);

  const handleObjection = (label, i) => {
    setLastClicked(i);
    incrementObjection();
    setClickCounts((prev) => ({ ...prev, [i]: (prev[i] || 0) + 1 }));
    logInteraction.mutate({ type: "OBJECTION_CLICKED", metadata: { button: label } });
    setTimeout(() => setLastClicked(null), 500);
  };

  return (
    <PageWrapper>
      <SectionHeader
        icon={Volume2}
        title="Objection Soundboard"
        sub="For all your dramatic courtroom needs"
      />

      {totalClicks > 0 && (
        <motion.p
          key={totalClicks}
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center text-gold-400/50 font-mono text-sm mt-6"
        >
          {totalClicks} objection{totalClicks !== 1 ? "s" : ""} filed with the court
        </motion.p>
      )}

      <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-3.5">
        {OBJECTIONS.map((obj, i) => (
          <motion.button
            key={i}
            onClick={() => handleObjection(obj.label, i)}
            className="relative group p-7 rounded-2xl border border-white/20 text-white font-display text-xl font-bold tracking-wide overflow-hidden"
            style={{ backgroundColor: obj.bg }}
            whileHover={{ scale: 1.02, y: -3 }}
            whileTap={{ scale: 0.97 }}
          >
            {/* Flash overlay */}
            {lastClicked === i && (
              <motion.div
                className="absolute inset-0 bg-white/12 rounded-2xl"
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              />
            )}

            <span className="relative z-10">{obj.label}</span>

            {/* Click count badge */}
            {clickCounts[i] > 0 && (
              <span
                className="absolute top-3 right-3 text-xs font-mono opacity-55"
                style={{ color: obj.accent }}
              >
                ×{clickCounts[i]}
              </span>
            )}

            {/* Hover icon */}
            <Zap
              className="absolute bottom-3 right-3 w-4 h-4 opacity-0 group-hover:opacity-18 transition-opacity"
              style={{ color: obj.accent }}
            />
          </motion.button>
        ))}
      </div>

      <p className="text-center text-cream/20 text-sm mt-8 font-mono italic">
        Each click is logged. The court reporter never sleeps.
      </p>
    </PageWrapper>
  );
}
