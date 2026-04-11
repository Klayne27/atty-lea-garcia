import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, ChevronLeft, ChevronRight, Scale } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import PageWrapper from "../components/PageWrapper";
import { useFlashcardStore } from "../store/store";
import { useLogInteraction } from "../hooks/useApi";
import { FLASHCARDS } from "../utils/constants";

export default function LatinPage() {
  // BUG FIX: setIndex now exists in store (was missing before)
  const { currentIndex, nextCard, prevCard, setIndex } = useFlashcardStore();
  const logInteraction = useLogInteraction();
  const [flipped, setFlipped] = useState(false);

  const card = FLASHCARDS[currentIndex];

  const handleFlip = () => {
    setFlipped((f) => !f);
    logInteraction.mutate({
      type: "FLASHCARD_FLIPPED",
      metadata: { card: card.latin },
    });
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
    <PageWrapper>
      <SectionHeader
        icon={BookOpen}
        title="Latin for Life"
        sub="Ancient wisdom, freshly translated for the modern attorney"
      />

      <div className="mt-14 flex flex-col items-center">
        {/* Dot progress — pill for active, circle for rest */}
        <div className="flex gap-2 mb-8 flex-wrap justify-center">
          {FLASHCARDS.map((_, i) => (
            <button
              key={i}
              onClick={() => handleDot(i)}
              className={`rounded-full transition-all duration-300 ${
                i === currentIndex
                  ? "w-7 h-2.5 bg-gold-400"
                  : "w-2.5 h-2.5 bg-cream/10 hover:bg-cream/40"
              }`}
              aria-label={`Card ${i + 1}`}
            />
          ))}
        </div>

        {/* 3D flip card */}
        <div
          className="w-full max-w-lg h-72 cursor-pointer select-none perspective-1200"
          onClick={handleFlip}
        >
          <motion.div
            className="relative w-full h-full"
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Front */}
            <div
              className="absolute inset-0 rounded-2xl border border-gold-400/30 glass-card flex flex-col items-center justify-center p-10"
              style={{ backfaceVisibility: "hidden" }}
            >
              <p className="text-gold-400/40 font-mono text-xs tracking-widest uppercase mb-6">
                {currentIndex + 1} of {FLASHCARDS.length} · tap to translate
              </p>
              <p className="font-display text-4xl md:text-5xl text-cream text-center font-bold leading-tight">
                {card.latin}
              </p>
              <Scale className="w-5 h-5 text-gold-400/20 mt-8" />
            </div>

            {/* Back */}
            <div
              className="absolute inset-0 rounded-2xl border border-gold-400 glass-card flex flex-col items-center justify-center p-10"
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
            >
              <p className="text-gold-400/60 font-mono text-xs tracking-widest uppercase mb-6">
                Modern Translation
              </p>
              <p className="font-serif text-xl text-cream/90 text-center italic leading-relaxed">
                {card.english}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-8 mt-10">
          <button
            onClick={handlePrev}
            className="w-12 h-12 flex items-center justify-center rounded-full border border-gold-400/20 text-gold-400 hover:bg-gold-400/10 transition-colors glass-card"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="text-cream/30 font-mono text-sm tabular-nums">
            {currentIndex + 1} / {FLASHCARDS.length}
          </span>

          <button
            onClick={handleNext}
            className="w-12 h-12 flex items-center justify-center rounded-full border border-gold-400/20 text-gold-400 hover:bg-gold-400/10 transition-colors glass-card"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Hint */}
        <p className="mt-6 text-cream/20 font-mono text-xs">
          Click the card to flip · Use arrows or dots to navigate
        </p>
      </div>
    </PageWrapper>
  );
}
