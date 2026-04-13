import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, ChevronLeft, ChevronRight, Scale } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import PageWrapper from "../components/PageWrapper";
import { useFlashcardStore } from "../store/store";
import { useLogInteraction } from "../hooks/useApi";
import { FLASHCARDS } from "../utils/constants";

// Each card gets its own gradient pair — front (dark) and back (warm lit)
const CARD_GRADIENTS = [
  {
    front: "linear-gradient(145deg, #0a1628 0%, #0f2040 40%, #1a1030 100%)",
    back: "linear-gradient(145deg, #1c1004 0%, #2a1a06 35%, #0f2040 100%)",
    glow: "rgba(201,168,76,0.22)",
  },
  {
    front: "linear-gradient(145deg, #060e1a 0%, #0a2040 45%, #0c1535 100%)",
    back: "linear-gradient(145deg, #0a1c04 0%, #102808 35%, #0a1628 100%)",
    glow: "rgba(96,165,250,0.18)",
  },
  {
    front: "linear-gradient(145deg, #0e0820 0%, #180c38 45%, #0a1628 100%)",
    back: "linear-gradient(145deg, #1a0a10 0%, #2c0e18 35%, #180c38 100%)",
    glow: "rgba(167,139,250,0.2)",
  },
  {
    front: "linear-gradient(145deg, #041018 0%, #062030 45%, #0a1628 100%)",
    back: "linear-gradient(145deg, #041410 0%, #082418 35%, #062030 100%)",
    glow: "rgba(52,211,153,0.18)",
  },
  {
    front: "linear-gradient(145deg, #100a04 0%, #1c1008 45%, #0a1628 100%)",
    back: "linear-gradient(145deg, #180a04 0%, #2a1006 35%, #1c1008 100%)",
    glow: "rgba(251,146,60,0.18)",
  },
  {
    front: "linear-gradient(145deg, #0a1628 0%, #0c1a3c 45%, #101828 100%)",
    back: "linear-gradient(145deg, #18040c 0%, #2c0814 35%, #0c1a3c 100%)",
    glow: "rgba(244,114,182,0.18)",
  },
  {
    front: "linear-gradient(145deg, #060e1a 0%, #101c38 45%, #0a1830 100%)",
    back: "linear-gradient(145deg, #0c1404 0%, #182008 35%, #101c38 100%)",
    glow: "rgba(201,168,76,0.2)",
  },
  {
    front: "linear-gradient(145deg, #0a0820 0%, #14103a 45%, #060e1a 100%)",
    back: "linear-gradient(145deg, #1a0c00 0%, #2a1400 35%, #14103a 100%)",
    glow: "rgba(251,191,36,0.2)",
  },
  {
    front: "linear-gradient(145deg, #04100c 0%, #081e14 45%, #0a1628 100%)",
    back: "linear-gradient(145deg, #100c04 0%, #1c1608 35%, #081e14 100%)",
    glow: "rgba(52,211,153,0.2)",
  },
  {
    front: "linear-gradient(145deg, #100c04 0%, #1c1808 45%, #0a1628 100%)",
    back: "linear-gradient(145deg, #0a0c20 0%, #12143a 35%, #1c1808 100%)",
    glow: "rgba(96,165,250,0.2)",
  },
];

export default function LatinPage() {
  const { currentIndex, nextCard, prevCard, setIndex } = useFlashcardStore();
  const logInteraction = useLogInteraction();
  const [flipped, setFlipped] = useState(false);

  const card = FLASHCARDS[currentIndex];
  const palette = CARD_GRADIENTS[currentIndex % CARD_GRADIENTS.length];

  const handleFlip = () => {
    setFlipped((f) => !f);
    logInteraction.mutate({ type: "FLASHCARD_FLIPPED", metadata: { card: card.latin } });
  };

  const handleNext = () => {
    setFlipped(false);
    setTimeout(() => nextCard(FLASHCARDS.length), 160);
  };
  const handlePrev = () => {
    setFlipped(false);
    setTimeout(() => prevCard(FLASHCARDS.length), 160);
  };
  const handleDot = (i) => {
    setFlipped(false);
    setTimeout(() => setIndex(i), 160);
  };

  return (
    <PageWrapper bgClassName="bg-navy-950" background={
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 20% 0%, rgba(30,20,8,0.9) 0%, transparent 65%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 85% 95%, rgba(201,168,76,0.05) 0%, transparent 60%)",
          }}
        />
        {/* Ruled parchment lines */}
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="absolute left-0 right-0 h-px"
            style={{ top: `${10 + i * 11}%`, background: "rgba(201,168,76,0.022)" }}
          />
        ))}
      </div>
    }
    >

      <SectionHeader
        icon={BookOpen}
        title="Latin for Life"
        sub="Ancient wisdom, freshly translated for the modern attorney"
      />

      <div className="mt-14 flex flex-col items-center">
        {/* Dot nav */}
        <div className="flex gap-2 mb-8 flex-wrap justify-center">
          {FLASHCARDS.map((_, i) => (
            <button
              key={i}
              onClick={() => handleDot(i)}
              aria-label={`Card ${i + 1}`}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === currentIndex ? "28px" : "10px",
                height: "10px",
                background: i === currentIndex ? "#C9A84C" : "rgba(245,240,232,0.12)",
              }}
            />
          ))}
        </div>

        {/* ── 3-D flip card ── */}
        <div
          className="w-full max-w-lg cursor-pointer select-none"
          style={{ height: "300px", perspective: "1400px" }}
          onClick={handleFlip}
        >
          {/* Ambient glow behind the card — changes with palette */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              className="absolute rounded-full pointer-events-none"
              style={{
                width: "340px",
                height: "200px",
                left: "50%",
                top: "50%",
                transform: "translate(-50%,-50%)",
                background: `radial-gradient(ellipse, ${palette.glow} 0%, transparent 70%)`,
                filter: "blur(24px)",
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            />
          </AnimatePresence>

          <motion.div
            className="relative w-full h-full"
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* ── FRONT ── */}
            <div
              className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-10"
              style={{
                backfaceVisibility: "hidden",
                background: palette.front,
                border: "1px solid rgba(201,168,76,0.22)",
                boxShadow:
                  "0 8px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(201,168,76,0.1)",
              }}
            >
              {/* Top gold line */}
              <div
                className="absolute top-0 left-8 right-8 h-px"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, rgba(201,168,76,0.5) 50%, transparent)",
                }}
              />

              {/* Corner ornaments */}
              <svg
                className="absolute top-3 left-3 opacity-30"
                width="20"
                height="20"
                viewBox="0 0 20 20"
              >
                <path
                  d="M2 18 L2 2 L18 2"
                  fill="none"
                  stroke="#C9A84C"
                  strokeWidth="1.2"
                />
              </svg>
              <svg
                className="absolute top-3 right-3 opacity-30"
                width="20"
                height="20"
                viewBox="0 0 20 20"
              >
                <path
                  d="M18 18 L18 2 L2 2"
                  fill="none"
                  stroke="#C9A84C"
                  strokeWidth="1.2"
                />
              </svg>
              <svg
                className="absolute bottom-3 left-3 opacity-30"
                width="20"
                height="20"
                viewBox="0 0 20 20"
              >
                <path
                  d="M2 2 L2 18 L18 18"
                  fill="none"
                  stroke="#C9A84C"
                  strokeWidth="1.2"
                />
              </svg>
              <svg
                className="absolute bottom-3 right-3 opacity-30"
                width="20"
                height="20"
                viewBox="0 0 20 20"
              >
                <path
                  d="M18 2 L18 18 L2 18"
                  fill="none"
                  stroke="#C9A84C"
                  strokeWidth="1.2"
                />
              </svg>

              <p className="text-gold-400/40 font-mono text-xs tracking-widest uppercase mb-6 relative z-10">
                {currentIndex + 1} of {FLASHCARDS.length} · tap to translate
              </p>
              <p
                className="font-display text-4xl md:text-5xl text-cream text-center font-bold leading-tight relative z-10"
                style={{ textShadow: `0 0 40px ${palette.glow}` }}
              >
                {card.latin}
              </p>
              <Scale className="w-5 h-5 text-gold-400/18 mt-8 relative z-10" />

              {/* Bottom line */}
              <div
                className="absolute bottom-0 left-8 right-8 h-px"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, rgba(201,168,76,0.18) 50%, transparent)",
                }}
              />
            </div>

            {/* ── BACK ── */}
            <div
              className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-10"
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
                background: palette.back,
                border: "1px solid rgba(201,168,76,0.45)",
                boxShadow: `0 8px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(201,168,76,0.2), 0 0 60px ${palette.glow}`,
              }}
            >
              {/* Bright top line on back */}
              <div
                className="absolute top-0 left-4 right-4 h-px"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, rgba(201,168,76,0.65) 50%, transparent)",
                }}
              />

              {/* Radial glow center */}
              <div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                style={{
                  background: `radial-gradient(ellipse 70% 55% at 50% 40%, ${palette.glow} 0%, transparent 70%)`,
                }}
              />

              {/* Corner ornaments — brighter on back */}
              <svg
                className="absolute top-3 left-3 opacity-50"
                width="20"
                height="20"
                viewBox="0 0 20 20"
              >
                <path
                  d="M2 18 L2 2 L18 2"
                  fill="none"
                  stroke="#C9A84C"
                  strokeWidth="1.2"
                />
              </svg>
              <svg
                className="absolute top-3 right-3 opacity-50"
                width="20"
                height="20"
                viewBox="0 0 20 20"
              >
                <path
                  d="M18 18 L18 2 L2 2"
                  fill="none"
                  stroke="#C9A84C"
                  strokeWidth="1.2"
                />
              </svg>
              <svg
                className="absolute bottom-3 left-3 opacity-50"
                width="20"
                height="20"
                viewBox="0 0 20 20"
              >
                <path
                  d="M2 2 L2 18 L18 18"
                  fill="none"
                  stroke="#C9A84C"
                  strokeWidth="1.2"
                />
              </svg>
              <svg
                className="absolute bottom-3 right-3 opacity-50"
                width="20"
                height="20"
                viewBox="0 0 20 20"
              >
                <path
                  d="M18 2 L18 18 L2 18"
                  fill="none"
                  stroke="#C9A84C"
                  strokeWidth="1.2"
                />
              </svg>

              <p className="text-gold-400/65 font-mono text-xs tracking-widest uppercase mb-6 relative z-10">
                Modern Translation
              </p>
              <p className="font-serif text-xl text-cream/90 text-center italic leading-relaxed relative z-10">
                {card.english}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-8 mt-10">
          <button
            onClick={handlePrev}
            className="w-12 h-12 flex items-center justify-center rounded-full transition-all text-gold-400"
            style={{
              background: "rgba(15,32,64,0.7)",
              border: "1px solid rgba(201,168,76,0.22)",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "rgba(201,168,76,0.1)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "rgba(15,32,64,0.7)")
            }
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="text-cream/30 font-mono text-sm tabular-nums">
            {currentIndex + 1} / {FLASHCARDS.length}
          </span>

          <button
            onClick={handleNext}
            className="w-12 h-12 flex items-center justify-center rounded-full transition-all text-gold-400"
            style={{
              background: "rgba(15,32,64,0.7)",
              border: "1px solid rgba(201,168,76,0.22)",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "rgba(201,168,76,0.1)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "rgba(15,32,64,0.7)")
            }
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-6 text-cream/20 font-mono text-xs">
          Click the card to flip · Use arrows or dots to navigate
        </p>
      </div>
    </PageWrapper>
  );
}
