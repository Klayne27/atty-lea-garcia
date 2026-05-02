import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Coffee,
  Play,
  Square,
  Gift,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Zap,
  FileText,
} from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import PageWrapper from "../components/PageWrapper";
import { SECONDS_PER_CREDIT, useCoffeeStore } from "../store/store";
import { formatTime } from "../utils/constants";
import { useClaimCoffee, useUpdateClaimNotes, useUpdateCoffeeCredits } from "../hooks/useCoffee";
import { useStats } from "../hooks/useStats";

const CREDITS_PER_CUP = 10;

const COFFEE_MENU = [
  {
    label: "Spanish Latte",
    emoji: "🥛",
    description: "Sweet, creamy, and sophisticated.",
  },
  { label: "Classic Espresso", emoji: "☕", description: "Short. Strong. Legendary." },
  { label: "Flat White", emoji: "🍶", description: "Smooth operator, like you." },
  {
    label: "3in1",
    emoji: "🏃",
    description: "The budget-friendly fuel for the daily hustle.",
  },
  {
    label: "Double Chocolate",
    emoji: "🍫",
    description: "Rich, decadent, and twice the indulgence.",
  },
  {
    label: "Cold Brew",
    emoji: "🧊",
    description: "For those late-night study sessions.",
  },
  { label: "Cortado", emoji: "🫙", description: "Equal parts coffee, equal parts grit." },
  {
    label: "Caramel Macchiato",
    emoji: "🍮",
    description: "You've earned something sweet.",
  },
];

// Small badge that appears next to the credit counter when a new credit is auto-awarded
function CreditEarnedPop({ count }) {
  return (
    <motion.span
      key={count}
      initial={{ opacity: 0, y: 10, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 500, damping: 24 }}
      className="inline-flex items-center gap-1 ml-3 px-2 py-0.5 rounded-full bg-gold-400/20 border border-gold-400/40 text-gold-400 text-sm font-mono"
    >
      <Zap className="w-3 h-3" />
      +1 credit
    </motion.span>
  );
}

/**
 * ClaimLedgerEntry
 *
 * One row in the coffee claim history. Tapping the note icon reveals
 * an inline textarea that auto-saves 800ms after the user stops typing.
 * No save button — it just works.
 *
 * @param {{ id, label, emoji, cupNumber, claimedAt, creditsSpent, notes }} entry
 * @param {number} index — for stagger animation
 */
function ClaimLedgerEntry({ entry, index }) {
  const [notesOpen, setNotesOpen] = useState(false);
  const [draft, setDraft] = useState(entry.notes ?? "");
  const [saving, setSaving] = useState(false);
  const debounceRef = useRef(null);
  const { mutate: saveNotes } = useUpdateClaimNotes();

  const hasNote = draft.trim().length > 0;

  const handleChange = useCallback(
    (e) => {
      const val = e.target.value;
      setDraft(val);
      setSaving(true);

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        saveNotes(
          { claimId: entry.id, notes: val },
          { onSettled: () => setSaving(false) },
        );
      }, 800);
    },
    [entry.id, saveNotes],
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className="rounded-xl border border-white/5 overflow-hidden"
      style={{ background: "rgba(10,22,40,0.6)" }}
    >
      {/* ── Main row ── */}
      <div className="flex items-center justify-between px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="text-lg">{entry.emoji ?? "☕"}</span>
          <div>
            <p className="text-cream/80 font-serif text-sm">{entry.label}</p>
            <p className="text-cream/25 font-mono text-xs">
              {new Date(entry.claimedAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-gold-400/60 font-mono text-xs">Cup #{entry.cupNumber}</p>
            <p className="text-cream/20 font-mono text-xs">−{entry.creditsSpent} credits</p>
          </div>

          {/* Note toggle button */}
          <button
            onClick={() => setNotesOpen((v) => !v)}
            title={notesOpen ? "Hide note" : "Add note"}
            className="p-1.5 rounded-lg transition-all"
            style={{
              color: hasNote ? "#C9A84C" : "rgba(245,240,232,0.2)",
              background: notesOpen ? "rgba(201,168,76,0.1)" : "transparent",
              border: `1px solid ${notesOpen ? "rgba(201,168,76,0.25)" : "transparent"}`,
            }}
          >
            <FileText className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ── Notes textarea ── */}
      <AnimatePresence initial={false}>
        {notesOpen && (
          <motion.div
            key="notes"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div
              className="px-5 pb-4"
              style={{ borderTop: "1px solid rgba(201,168,76,0.08)" }}
            >
              <div className="relative mt-3">
                <textarea
                  value={draft}
                  onChange={handleChange}
                  placeholder="Add a note about this cup… auto-saved"
                  rows={2}
                  className="w-full px-3 py-2.5 rounded-lg text-cream/70 text-xs font-serif placeholder-cream/20 resize-none focus:outline-none transition-all"
                  style={{
                    background: "rgba(6,14,26,0.7)",
                    border: "1px solid rgba(201,168,76,0.15)",
                    caretColor: "#C9A84C",
                  }}
                  onFocus={(e) =>
                    (e.target.style.borderColor = "rgba(201,168,76,0.4)")
                  }
                  onBlur={(e) =>
                    (e.target.style.borderColor = "rgba(201,168,76,0.15)")
                  }
                />
                {/* Saving indicator */}
                <AnimatePresence>
                  {saving && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute bottom-2.5 right-3 text-gold-400/40 font-mono text-[10px]"
                    >
                      saving…
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function CoffeePage() {
  const {
    isRunning,
    elapsedSeconds,
    totalCreditsEarned,
    pendingCreditSync,
    clearPendingSync,
    startTimer,
    stopTimer,
    setTotalCredits,
  } = useCoffeeStore();

  const { stats } = useStats();
  const { updateCoffeeCredits } = useUpdateCoffeeCredits();
  const { claimCoffee, isClaiming } = useClaimCoffee();

  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedDrink, setSelectedDrink] = useState(COFFEE_MENU[0]);
  const [justClaimed, setJustClaimed] = useState(null);
  const [claimError, setClaimError] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [lastCreditCount, setLastCreditCount] = useState(null); // for pop animation

  // Hydrate local credit balance from DB on first load
  useEffect(() => {
    if (stats?.coffeeCredits !== undefined) setTotalCredits(stats.coffeeCredits);
  }, [stats?.coffeeCredits, setTotalCredits]);

  // ── Auto-sync to DB when credits are auto-awarded mid-session ────────────────
  // pendingCreditSync is set by _checkAndAwardCredits() in the store whenever
  // elapsed time crosses a new 900s boundary (including after tab wake-up).
  useEffect(() => {
    if (!pendingCreditSync) return;

    // Sync the new total to the DB, then clear the flag.
    updateCoffeeCredits(totalCreditsEarned).then(() => {
      clearPendingSync();
      setLastCreditCount((n) => (n ?? 0) + 1); // trigger the pop animation
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingCreditSync]);

  const handleStart = () => {
    startTimer();
  };

  const handleStop = async () => {
    const newTotal = stopTimer();
    await updateCoffeeCredits(newTotal);
  };

  const handleClaim = async () => {
    setClaimError(null);
    try {
      const data = await claimCoffee({
        label: selectedDrink.label,
        emoji: selectedDrink.emoji,
      });
      setMenuOpen(false);
      setJustClaimed({ ...data.claim, emoji: selectedDrink.emoji });
      setTimeout(() => setJustClaimed(null), 4000);
    } catch (err) {
      setClaimError(err.message);
    }
  };

  const sessionCredits = Math.floor(elapsedSeconds / SECONDS_PER_CREDIT);
  const canClaim = totalCreditsEarned >= CREDITS_PER_CUP;
  const cupsAvailable = Math.floor(totalCreditsEarned / CREDITS_PER_CUP);
  const claimHistory = stats?.coffeeClaimHistory ?? [];
  const claimedCups = stats?.claimedCups ?? 0;

  // Progress within the current 15-min segment (for the arc and the progress bar)
  const secondsInSegment = elapsedSeconds % SECONDS_PER_CREDIT;
  const CIRC = 2 * Math.PI * 108;
  const arcOffset = CIRC - secondsInSegment * (CIRC / SECONDS_PER_CREDIT);

  return (
    <PageWrapper
      bgClassName="bg-navy-950"
      background={
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse 70% 55% at 30% 0%, rgba(40,20,4,0.95) 0%, transparent 65%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse 55% 50% at 80% 100%, rgba(201,130,20,0.06) 0%, transparent 60%)",
            }}
          />
          {[38, 50, 62].map((x, i) => (
            <motion.div
              key={x}
              style={{
                position: "absolute",
                top: "6px",
                left: `${x}%`,
                width: "1px",
                height: "52px",
                background: "linear-gradient(to top, rgba(201,168,76,0.1), transparent)",
                opacity: 0.5,
              }}
              animate={{
                scaleY: [1, 1.5, 1],
                opacity: [0.25, 0.55, 0.25],
                y: [0, -14, 0],
              }}
              transition={{
                duration: 2.6 + i * 0.35,
                delay: i * 0.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      }
    >
      <SectionHeader
        icon={Coffee}
        title="Billable Hours"
        sub="Because surviving law school requires caffeine compensation"
      />

      {/* ── Timer Ring ── */}
      <motion.div
        className="mt-14 flex flex-col items-center"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <div className="relative w-64 h-64">
          {isRunning && (
            <motion.div
              className="absolute inset-0 rounded-full pointer-events-none"
              animate={{
                boxShadow: [
                  "0 0 30px rgba(201,168,76,0.08)",
                  "0 0 65px rgba(201,168,76,0.2)",
                  "0 0 30px rgba(201,168,76,0.08)",
                ],
              }}
              transition={{ duration: 2.2, repeat: Infinity }}
            />
          )}

          <svg
            className="absolute inset-0 w-full h-full -rotate-90"
            viewBox="0 0 240 240"
            fill="none"
          >
            <defs>
              <linearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#C9A84C" />
                <stop offset="100%" stopColor="#D4AF37" />
              </linearGradient>
            </defs>
            <circle
              cx="120"
              cy="120"
              r="116"
              stroke="rgba(201,168,76,0.05)"
              strokeWidth="1"
            />
            <circle
              cx="120"
              cy="120"
              r="108"
              stroke="rgba(201,168,76,0.08)"
              strokeWidth="4"
            />
            {Array.from({ length: 60 }).map((_, i) => {
              const angle = (i / 60) * 2 * Math.PI - Math.PI / 2;
              const major = i % 15 === 0;
              const r1 = major ? 99 : 104;
              return (
                <line
                  key={i}
                  x1={120 + 108 * Math.cos(angle)}
                  y1={120 + 108 * Math.sin(angle)}
                  x2={120 + r1 * Math.cos(angle)}
                  y2={120 + r1 * Math.sin(angle)}
                  stroke={`rgba(201,168,76,${major ? 0.22 : 0.07})`}
                  strokeWidth={major ? 2 : 0.8}
                />
              );
            })}
            {isRunning && (
              <circle
                cx="120"
                cy="120"
                r="108"
                stroke="url(#arcGrad)"
                strokeWidth="3.5"
                strokeDasharray={CIRC}
                strokeDashoffset={arcOffset}
                strokeLinecap="round"
                style={{ transition: "stroke-dashoffset 1s linear" }}
              />
            )}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.p
              className="font-mono text-5xl font-bold tabular-nums"
              style={{
                color: "#C9A84C",
                textShadow: isRunning ? "0 0 24px rgba(201,168,76,0.4)" : "none",
              }}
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

        {/* Controls */}
        <div className="mt-10 flex gap-4">
          {!isRunning ? (
            <motion.button
              onClick={handleStart}
              className="flex items-center gap-2.5 px-10 py-4 rounded-xl font-bold text-base text-navy-950"
              style={{
                background: "linear-gradient(135deg, #C9A84C 0%, #D4AF37 100%)",
                boxShadow: "0 4px 24px rgba(201,168,76,0.2)",
              }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
            >
              <Play className="w-5 h-5" /> Start Billing
            </motion.button>
          ) : (
            <motion.button
              onClick={handleStop}
              className="flex items-center gap-2.5 px-10 py-4 rounded-xl font-bold text-base text-white"
              style={{
                background: "linear-gradient(135deg, #991b1b 0%, #b91c1c 100%)",
                boxShadow: "0 4px 20px rgba(153,27,27,0.3)",
              }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
            >
              <Square className="w-5 h-5" /> Recess
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* ── Credits Card ── */}
      <motion.div
        className="mt-8 rounded-2xl relative overflow-hidden"
        style={{
          background:
            "linear-gradient(160deg, rgba(40,20,4,0.8) 0%, rgba(15,32,64,0.9) 50%, rgba(6,14,26,0.95) 100%)",
          border: "1px solid rgba(201,168,76,0.24)",
        }}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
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

        <div className="p-8 text-center">
          <p className="text-cream/80 font-mono text-sm uppercase tracking-widest mb-3">
            Total Coffee Credits Earned
          </p>

          {/* Credit counter + animated pop badge */}
          <div className="flex items-center justify-center">
            <motion.p
              className="font-display text-7xl font-bold"
              style={{ color: "#C9A84C", textShadow: "0 0 40px rgba(201,168,76,0.22)" }}
              key={totalCreditsEarned}
              initial={{ scale: 1.15 }}
              animate={{ scale: 1 }}
            >
              {totalCreditsEarned}
            </motion.p>
            <AnimatePresence mode="wait">
              {pendingCreditSync && (
                <CreditEarnedPop key={lastCreditCount} count={lastCreditCount} />
              )}
            </AnimatePresence>
          </div>

          <p className="text-cream/50 text-sm mt-3 font-mono">
            1 credit = 15 minutes · {CREDITS_PER_CUP} credits = 1 coffee
          </p>

          {/* Progress toward next cup */}
          <div className="mt-6 mx-auto max-w-xs">
            <div className="flex justify-between text-xs font-mono mb-2">
              <span className="text-cream/50">Progress to next cup</span>
              <span className="text-gold-400/70">
                {totalCreditsEarned % CREDITS_PER_CUP} / {CREDITS_PER_CUP}
              </span>
            </div>
            <div
              className="h-1.5 rounded-full overflow-hidden"
              style={{ background: "rgba(22,32,53,0.9)" }}
            >
              <motion.div
                className="h-full rounded-full bg-gold-400"
                animate={{
                  width: `${((totalCreditsEarned % CREDITS_PER_CUP) / CREDITS_PER_CUP) * 100}%`,
                }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>
          </div>

          <p className="text-gold-400/70 text-base mt-5 font-serif italic">
            {totalCreditsEarned === 0 &&
              "Start the timer. The coffee will not pay for itself."}
            {totalCreditsEarned > 0 &&
              totalCreditsEarned < CREDITS_PER_CUP &&
              "Just getting warmed up, Attorney."}
            {totalCreditsEarned >= CREDITS_PER_CUP &&
              totalCreditsEarned < 50 &&
              `You've earned ${cupsAvailable} cup${cupsAvailable !== 1 ? "s" : ""}. Counsel, you may proceed.`}
            {totalCreditsEarned >= 50 &&
              "Senior Partner energy. The firm is deeply impressed."}
          </p>
        </div>

        {/* ── Claim Section ── */}
        {canClaim && (
          <div className="px-8 pb-8">
            <div className="h-px bg-gold-400/10 mb-6" />
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-cream font-display text-lg font-bold">
                  ☕ {cupsAvailable} Cup{cupsAvailable !== 1 ? "s" : ""} Ready to Claim
                </p>
                <p className="text-cream/35 font-mono text-xs mt-0.5">
                  {CREDITS_PER_CUP} credits per redemption · Saved to your record
                </p>
              </div>
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                className="text-3xl"
              >
                🎁
              </motion.div>
            </div>

            {/* Drink selector */}
            <div className="mb-4">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="w-full flex items-center justify-between px-5 py-3.5 rounded-xl border border-gold-400/25 glass-card text-cream hover:border-gold-400/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{selectedDrink.emoji}</span>
                  <div className="text-left">
                    <p className="font-serif text-base text-cream">
                      {selectedDrink.label}
                    </p>
                    <p className="text-cream/35 text-xs font-mono">
                      {selectedDrink.description}
                    </p>
                  </div>
                </div>
                {menuOpen ? (
                  <ChevronUp className="w-4 h-4 text-gold-400/50 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gold-400/50 flex-shrink-0" />
                )}
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2 rounded-xl border border-gold-400/15 glass-card overflow-hidden">
                      {COFFEE_MENU.map((drink) => (
                        <button
                          key={drink.label}
                          onClick={() => {
                            setSelectedDrink(drink);
                            setMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-white/5 ${selectedDrink.label === drink.label ? "bg-gold-400/10" : ""}`}
                        >
                          <span className="text-xl">{drink.emoji}</span>
                          <div className="flex-1">
                            <p className="font-serif text-base text-cream">
                              {drink.label}
                            </p>
                            <p className="text-cream/35 text-xs font-mono">
                              {drink.description}
                            </p>
                          </div>
                          {selectedDrink.label === drink.label && (
                            <CheckCircle2 className="w-4 h-4 text-gold-400 flex-shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {claimError && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-4 flex items-center gap-2.5 px-4 py-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-sm font-mono"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {claimError}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              onClick={handleClaim}
              disabled={isClaiming}
              className="w-full flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-base text-navy-950 relative overflow-hidden disabled:opacity-70 disabled:cursor-not-allowed"
              style={{
                background: "linear-gradient(135deg, #C9A84C 0%, #D4AF37 100%)",
                boxShadow: "0 4px 28px rgba(201,168,76,0.3)",
              }}
              whileHover={{
                scale: isClaiming ? 1 : 1.02,
                boxShadow: "0 6px 36px rgba(201,168,76,0.45)",
              }}
              whileTap={{ scale: isClaiming ? 1 : 0.97 }}
            >
              {isClaiming ? (
                <span className="flex items-center gap-2">
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="inline-block"
                  >
                    ⚙️
                  </motion.span>
                  Filing with the court...
                </span>
              ) : (
                <>
                  <Gift className="w-5 h-5" />
                  Claim {selectedDrink.emoji} {selectedDrink.label}
                  <span className="absolute right-4 text-navy-950/40 text-sm font-mono">
                    −{CREDITS_PER_CUP} credits
                  </span>
                </>
              )}
            </motion.button>
          </div>
        )}
      </motion.div>

      {/* ── Success Toast ── */}
      <AnimatePresence>
        {justClaimed && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className="mt-5 p-6 rounded-2xl border border-gold-400/40 text-center"
            style={{
              background:
                "linear-gradient(135deg, rgba(201,168,76,0.12) 0%, rgba(15,32,64,0.8) 100%)",
            }}
          >
            <motion.p
              className="text-4xl mb-3"
              animate={{ scale: [1, 1.2, 1], rotate: [0, -8, 8, 0] }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              {justClaimed.emoji}
            </motion.p>
            <p className="text-gold-400 font-display text-xl font-bold">
              Enjoy your {justClaimed.label}!
            </p>
            <p className="text-cream/45 font-serif italic text-sm mt-1">
              Cup #{justClaimed.cupNumber} · Logged to your permanent record, Attorney.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Coffee Ledger ── */}
      {claimHistory.length > 0 && (
        <motion.div
          className="mt-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <button
            onClick={() => setHistoryOpen((o) => !o)}
            className="w-full flex items-center justify-between px-5 py-4 rounded-xl border border-gold-400/15 glass-card text-cream/50 hover:text-cream/80 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Coffee className="w-4 h-4 text-gold-400/50" />
              <span className="font-mono text-sm">
                Coffee Ledger — {claimedCups} cup{claimedCups !== 1 ? "s" : ""} on record
              </span>
            </div>
            {historyOpen ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          <AnimatePresence>
            {historyOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                {/* Hint line — only shown when ledger first opens */}
                <p className="text-cream/15 font-mono text-[10px] uppercase tracking-widest text-center mt-3 mb-2">
                  Tap 📝 on any entry to add a note
                </p>
                <div className="mt-1 space-y-2">
                  {claimHistory.map((entry, i) => (
                    <ClaimLedgerEntry key={entry.id} entry={entry} index={i} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </PageWrapper>
  );
}
