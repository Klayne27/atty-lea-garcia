import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Star, Scale } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import { QUOTES } from "../utils/constants";

// Deterministic star positions
const STARS = [
  { x: 8, y: 12, s: 2, d: 0 },
  { x: 92, y: 8, s: 1.5, d: 0.4 },
  { x: 5, y: 55, s: 1, d: 0.8 },
  { x: 95, y: 45, s: 2.5, d: 1.2 },
  { x: 15, y: 80, s: 1.5, d: 0.2 },
  { x: 88, y: 75, s: 1, d: 0.9 },
  { x: 50, y: 5, s: 2, d: 0.6 },
  { x: 72, y: 25, s: 1.5, d: 1.5 },
  { x: 28, y: 38, s: 1, d: 0.3 },
  { x: 62, y: 68, s: 1.5, d: 1.0 },
];

function VisionQuote({ quote, index, scrollYProgress }) {
  const isRight = index % 2 !== 0;
  const x = useTransform(scrollYProgress, [0, 1], [isRight ? 200 : -200, 0]);
  const opacity = useTransform(
    scrollYProgress,
    [0.04 * index, 0.04 * index + 0.22],
    [0, 1],
  );

  return (
    <motion.div
      style={{ x, opacity }}
      className={`flex items-start gap-5 ${isRight ? "flex-row-reverse text-right" : ""}`}
    >
      {/* Star icon bubble */}
      <div
        className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center mt-1"
        style={{
          background:
            "linear-gradient(135deg, rgba(201,168,76,0.18) 0%, rgba(201,168,76,0.05) 100%)",
          border: "1px solid rgba(201,168,76,0.3)",
        }}
      >
        <Star className="w-4 h-4 text-gold-400" />
      </div>

      {/* Quote card */}
      <motion.div
        className={`flex-1 p-5 rounded-2xl relative overflow-hidden ${isRight ? "text-right" : ""}`}
        style={{
          background: `linear-gradient(${isRight ? "225deg" : "135deg"}, rgba(15,32,64,0.62) 0%, rgba(6,14,26,0.82) 100%)`,
          border: `1px solid rgba(201,168,76,${0.08 + index * 0.015})`,
          borderLeft: isRight ? undefined : "2px solid rgba(201,168,76,0.28)",
          borderRight: isRight ? "2px solid rgba(201,168,76,0.28)" : undefined,
        }}
        whileHover={{ scale: 1.015 }}
        transition={{ duration: 0.2 }}
      >
        {/* Subtle inner sheen */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "40px",
            background: "linear-gradient(to bottom, rgba(201,168,76,0.04), transparent)",
            pointerEvents: "none",
          }}
        />
        <p className="font-serif text-xl text-cream/78 leading-relaxed italic relative">
          {quote}
        </p>
      </motion.div>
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
    <div
      ref={ref}
      className="relative py-24 px-6 min-h-[calc(100vh-3.5rem)] overflow-hidden bg-navy-950"
    >
      {/* ── Background ── */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 80% 60% at 15% 5%, rgba(6,18,50,0.95) 0%, transparent 65%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 60% 50% at 90% 95%, rgba(201,168,76,0.05) 0%, transparent 55%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(10,18,45,0.4) 0%, transparent 80%)",
          }}
        />
        {/* Twinkling stars */}
        {STARS.map((s, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.s,
              height: s.s,
              background: "#C9A84C",
            }}
            animate={{ opacity: [0.12, 0.55, 0.12], scale: [1, 1.6, 1] }}
            transition={{
              duration: 3 + i * 0.5,
              delay: s.d,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="max-w-3xl mx-auto relative z-10">
        <SectionHeader
          icon={Star}
          title="The Vision Board"
          sub="Everything you are becoming"
        />

        <div className="mt-18 space-y-12">
          {QUOTES.map((quote, i) => (
            <VisionQuote
              key={i}
              quote={quote}
              index={i}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>

        {/* Closing blockquote */}
        <motion.div
          className="mt-24 p-10 rounded-2xl relative overflow-hidden text-center"
          style={{
            background:
              "linear-gradient(160deg, rgba(6,18,50,0.9) 0%, rgba(15,32,64,0.85) 50%, rgba(6,14,26,0.95) 100%)",
            border: "1px solid rgba(201,168,76,0.24)",
          }}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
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
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse 50% 40% at 50% 0%, rgba(201,168,76,0.05) 0%, transparent 70%)",
            }}
          />
          <Scale
            className="w-10 h-10 mx-auto mb-6 relative"
            style={{ color: "rgba(201,168,76,0.5)" }}
          />
          <blockquote className="font-serif text-2xl text-cream/70 italic leading-relaxed relative">
            "The measure of a lawyer is not their knowledge of statutes, but their
            devotion to justice."
          </blockquote>
          <p className="text-gold-400/40 font-mono text-xs mt-6 tracking-widest uppercase relative">
            A truth worth carrying
          </p>
        </motion.div>
      </div>
    </div>
  );
}
