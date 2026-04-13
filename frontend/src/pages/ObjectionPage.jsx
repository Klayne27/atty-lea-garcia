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
    <PageWrapper bgClassName="bg-navy-950" background ={
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(20,8,4,0.95) 0%, transparent 65%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 40% 40% at 50% 50%, rgba(30,10,2,0.4) 0%, transparent 70%)",
          }}
        />
        {/* Spotlight cone from top center */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "50%",
            transform: "translateX(-50%)",
            width: "220px",
            height: "100%",
            clipPath: "polygon(33% 0%, 67% 0%, 100% 100%, 0% 100%)",
            background:
              "linear-gradient(to bottom, rgba(201,168,76,0.1) 0%, rgba(201,168,76,0.02) 35%, transparent 65%)",
          }}
        />
      </div>
    }
    >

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
          className="text-center font-mono text-sm mt-6"
          style={{ color: "rgba(201,168,76,0.5)" }}
        >
          {totalClicks} objection{totalClicks !== 1 ? "s" : ""} filed with the court
        </motion.p>
      )}

      <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-3.5">
        {OBJECTIONS.map((obj, i) => (
          <motion.button
            key={i}
            onClick={() => handleObjection(obj.label, i)}
            className="relative group rounded-2xl overflow-hidden text-white font-display text-xl font-bold tracking-wide"
            style={{
              padding: "28px 24px",
              background: `linear-gradient(160deg, ${obj.bg}f0 0%, ${obj.bg}bb 100%)`,
              border: "1px solid rgba(255,255,255,0.12)",
              boxShadow: `0 4px 24px ${obj.bg}55`,
            }}
            whileHover={{ scale: 1.03, y: -4, boxShadow: `0 12px 40px ${obj.bg}88` }}
            whileTap={{ scale: 0.97 }}
          >
            {/* Top sheen */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "48px",
                background:
                  "linear-gradient(to bottom, rgba(255,255,255,0.09), transparent)",
                pointerEvents: "none",
              }}
            />

            {/* Click flash */}
            {lastClicked === i && (
              <motion.div
                className="absolute inset-0"
                initial={{ opacity: 0.35 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                style={{
                  background: `radial-gradient(circle, ${obj.accent}50 0%, transparent 70%)`,
                }}
              />
            )}

            <span className="relative z-10">{obj.label}</span>

            {/* Per-button click count */}
            {clickCounts[i] > 0 && (
              <span
                className="absolute top-3 right-3 text-xs font-mono"
                style={{ color: obj.accent, opacity: 0.65 }}
              >
                ×{clickCounts[i]}
              </span>
            )}

            {/* Hover zap */}
            <Zap
              className="absolute bottom-3 right-3 w-4 h-4 opacity-0 group-hover:opacity-25 transition-opacity"
              style={{ color: obj.accent }}
            />

            {/* Bottom accent line on hover */}
            <div
              className="absolute bottom-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity"
              style={{
                background: `linear-gradient(90deg, transparent, ${obj.accent} 50%, transparent)`,
              }}
            />
          </motion.button>
        ))}
      </div>

      <p className="text-center text-cream/18 text-sm mt-8 font-mono italic">
        Each click is logged. The court reporter never sleeps.
      </p>
    </PageWrapper>
  );
}
