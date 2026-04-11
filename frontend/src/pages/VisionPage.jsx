import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Star, Scale } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import { QUOTES } from "../utils/constants";

// Each quote is its own component so useTransform is called at the top level
// (avoids the Rules-of-Hooks violation from calling hooks inside a loop)
function VisionQuote({ quote, index, scrollYProgress }) {
  const x = useTransform(scrollYProgress, [0, 1], [index % 2 === 0 ? -80 : 80, 0]);
  const opacity = useTransform(
    scrollYProgress,
    [0.04 * index, 0.04 * index + 0.22],
    [0, 1],
  );

  return (
    <motion.div
      style={{ x, opacity }}
      className={`flex items-start gap-5 ${
        index % 2 !== 0 ? "flex-row-reverse text-right" : ""
      }`}
    >
      <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gold-400/10 border border-gold-400/30 flex items-center justify-center mt-1">
        <Star className="w-3.5 h-3.5 text-gold-400" />
      </div>
      <p className="font-serif text-xl text-cream/75 leading-relaxed italic flex-1">
        {quote}
      </p>
    </motion.div>
  );
}

export default function VisionPage() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  return (
    <div ref={ref} className="py-24 px-6 min-h-[calc(100vh-3.5rem)]">
      <div className="max-w-3xl mx-auto">
        <SectionHeader
          icon={Star}
          title="The Vision Board"
          sub="Everything you are becoming"
        />

        <div className="mt-18 space-y-16">
          {QUOTES.map((quote, i) => (
            <VisionQuote
              key={i}
              quote={quote}
              index={i}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>

        {/* Closing quote card — glassmorphism */}
        <motion.div
          className="mt-24 p-10 rounded-2xl border border-gold-400/20 glass-card text-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Scale className="w-10 h-10 text-gold-400/50 mx-auto mb-6" />
          <blockquote className="font-serif text-2xl text-cream/70 italic leading-relaxed">
            "The measure of a lawyer is not their knowledge of statutes, but their
            devotion to justice."
          </blockquote>
          <p className="text-gold-400/40 font-mono text-xs mt-6 tracking-widest uppercase">
            A truth worth carrying
          </p>
        </motion.div>
      </div>
    </div>
  );
}
