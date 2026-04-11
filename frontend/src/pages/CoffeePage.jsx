import { useEffect } from "react";
import { motion } from "framer-motion";
import { Coffee, Play, Square } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import PageWrapper from "../components/PageWrapper";
import { useCoffeeStore } from "../store/store";
import { useStats, useUpdateCoffeeCredits, useLogInteraction } from "../hooks/useApi";
import { formatTime } from "../utils/constants";

export default function CoffeePage() {
  const {
    isRunning,
    elapsedSeconds,
    totalCreditsEarned,
    startTimer,
    stopTimer,
    setTotalCredits,
  } = useCoffeeStore();

  const { data: stats } = useStats();
  const updateCredits = useUpdateCoffeeCredits();
  const logInteraction = useLogInteraction();

  // Hydrate from DB on mount
  useEffect(() => {
    if (stats?.coffeeCredits !== undefined) setTotalCredits(stats.coffeeCredits);
  }, [stats?.coffeeCredits, setTotalCredits]);

  const handleStart = () => {
    startTimer();
    logInteraction.mutate({ type: "COFFEE_TIMER_STARTED" });
  };

  const handleStop = async () => {
    // BUG FIX: stopTimer now returns the NEW TOTAL (not delta)
    // so we never double-add by re-reading stale totalCreditsEarned from component scope
    const newTotal = stopTimer();
    await updateCredits.mutateAsync(newTotal);
    logInteraction.mutate({
      type: "COFFEE_TIMER_STOPPED",
      metadata: { totalCredits: newTotal },
    });
  };

  const sessionCredits = Math.floor(elapsedSeconds / 300);

  // SVG arc: r=108, circ≈678.6
  const CIRC = 2 * Math.PI * 108;
  const arcOffset = CIRC - (elapsedSeconds % 60) * (CIRC / 60);

  return (
    <PageWrapper>
      <SectionHeader
        icon={Coffee}
        title="Billable Hours"
        sub="Because surviving law school requires caffeine compensation"
      />

      <motion.div
        className="mt-14 flex flex-col items-center"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <div className="relative w-64 h-64">
          <svg
            className="absolute inset-0 w-full h-full -rotate-90"
            viewBox="0 0 240 240"
            fill="none"
          >
            {/* Track */}
            <circle
              cx="120"
              cy="120"
              r="108"
              stroke="rgba(201,168,76,0.08)"
              strokeWidth="4"
            />
            {/* Progress arc */}
            {isRunning && (
              <circle
                cx="120"
                cy="120"
                r="108"
                stroke="rgba(201,168,76,0.55)"
                strokeWidth="3"
                strokeDasharray={CIRC}
                strokeDashoffset={arcOffset}
                strokeLinecap="round"
                style={{ transition: "stroke-dashoffset 0.9s linear" }}
              />
            )}
            {/* Outer decorative ring */}
            <circle
              cx="120"
              cy="120"
              r="114"
              stroke="rgba(201,168,76,0.06)"
              strokeWidth="1"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.p
              className="font-mono text-5xl font-bold text-gold-400 tabular-nums"
              animate={isRunning ? { opacity: [1, 0.6, 1] } : { opacity: 1 }}
              transition={{ duration: 1.6, repeat: Infinity }}
            >
              {formatTime(elapsedSeconds)}
            </motion.p>
            <p className="text-cream/35 text-sm mt-2 font-mono">
              +{sessionCredits} credit{sessionCredits !== 1 ? "s" : ""} this session
            </p>
          </div>
        </div>

        <div className="mt-10 flex gap-4">
          {!isRunning ? (
            <motion.button
              onClick={handleStart}
              className="flex items-center gap-2.5 px-10 py-4 bg-gold-400 text-navy-950 rounded-xl font-bold text-base hover:bg-gold-300 transition-colors"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
            >
              <Play className="w-5 h-5" /> Start Billing
            </motion.button>
          ) : (
            <motion.button
              onClick={handleStop}
              className="flex items-center gap-2.5 px-10 py-4 bg-red-800 text-white rounded-xl font-bold text-base hover:bg-red-700 transition-colors"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
            >
              <Square className="w-5 h-5" /> Recess
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Credits card */}
      <motion.div
        className="mt-12 p-8 rounded-2xl border border-gold-400/20 glass-card text-center"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <p className="text-cream/35 font-mono text-sm uppercase tracking-widest mb-3">
          Total Coffee Credits Earned
        </p>
        <motion.p
          className="text-gold-400 font-display text-7xl font-bold"
          key={totalCreditsEarned}
          initial={{ scale: 1.15 }}
          animate={{ scale: 1 }}
        >
          {totalCreditsEarned}
        </motion.p>
        <p className="text-cream/25 text-sm mt-3 font-mono">
          1 credit = 5 minutes of legally billable suffering
        </p>
        <p className="text-gold-400/60 text-base mt-5 font-serif italic">
          {totalCreditsEarned === 0 &&
            "Start the timer. The coffee will not pay for itself."}
          {totalCreditsEarned > 0 &&
            totalCreditsEarned < 10 &&
            "Just getting warmed up, Counselor."}
          {totalCreditsEarned >= 10 &&
            totalCreditsEarned < 50 &&
            "The firm is impressed. Coffee incoming."}
          {totalCreditsEarned >= 50 && "Senior Partner energy. Respect."}
        </p>
      </motion.div>
    </PageWrapper>
  );
}
