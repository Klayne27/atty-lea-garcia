import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Scale, CheckCircle2 } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import { NAV_ITEMS, MILESTONES, SITE_NAME, SITE_TAGLINE } from "../utils/constants";

export default function HomePage() {
  const navigate = useNavigate();
  return (
    <div>
      <HeroSection navigate={navigate} />
      <TimelineSection />
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function HeroSection({ navigate }) {
  return (
    <section className="relative min-h-[calc(100vh-3.5rem)] py-10 flex flex-col items-center justify-center overflow-hidden px-6">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#1e3a5f_0%,_#0a1628_70%)]" />
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23c9a84c'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <motion.div
        className="relative z-10 text-center max-w-3xl w-full"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      >
        <motion.div
          className="flex items-center justify-center gap-4 mb-10"
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
        >
          <div className="h-px w-24 bg-gradient-to-r from-transparent to-gold-400" />
          <Scale className="text-gold-400 w-6 h-6" />
          <div className="h-px w-24 bg-gradient-to-l from-transparent to-gold-400" />
        </motion.div>

        {/* Photo */}
        <motion.div
          className="mx-auto mb-12 relative w-52 h-52 rounded-full"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          whileHover="hover"
        >
          <motion.div
            className="w-full h-full rounded-full border-2 border-gold-400 overflow-hidden"
            variants={{ hover: { boxShadow: "0 0 50px rgba(201,168,76,0.25)" } }}
          >
            <div className="w-full h-full bg-navy-800 flex flex-col items-center justify-center gap-3">
              <img src={"/attylea.png"} />
            </div>
          </motion.div>
          <div className="absolute -inset-2 rounded-full border border-gold-400/20" />
          <div className="absolute -inset-4 rounded-full border border-gold-400/10" />
        </motion.div>

        <motion.p
          className="text-gold-400 font-serif tracking-[0.3em] text-sm uppercase mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          In Honor of
        </motion.p>

        <motion.h1
          className="font-display text-4xl md:text-8xl text-cream font-bold leading-none mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, duration: 0.8 }}
        >
          Future Attorney
          <span className="block text-gold-400">Cha</span>
        </motion.h1>

        <motion.p
          className="text-cream/40 font-serif italic text-xl mt-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          {SITE_TAGLINE}
        </motion.p>

        <motion.div
          className="flex items-center justify-center gap-4 mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
        >
          <div className="h-px w-10 bg-gold-400/30" />
          <span className="text-gold-400/60 font-display text-sm tracking-[0.25em] uppercase">
            {SITE_NAME}
          </span>
          <div className="h-px w-10 bg-gold-400/30" />
        </motion.div>

        <motion.div
          className="mt-14 flex flex-wrap justify-center gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6 }}
        >
          {NAV_ITEMS.slice(1).map(({ to, label, icon: Icon }, i) => (
            <motion.button
              key={to}
              onClick={() => navigate(to)}
              className="flex items-center gap-2 px-5 py-2.5 border border-gold-400/20 rounded-full text-base text-cream/60 hover:text-gold-400 hover:border-gold-400/50 transition-all font-mono glass-card"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.65 + i * 0.07 }}
              whileHover={{ scale: 1.04 }}
            >
              <Icon className="w-4 h-4" />
              {label}
            </motion.button>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}

// ─── Timeline ─────────────────────────────────────────────────────────────────
function TimelineSection() {
  return (
    <section className="py-20 md:py-28 px-6 bg-navy-950">
      <div className="max-w-4xl mx-auto">
        <SectionHeader
          icon={Scale}
          title="The Journey"
          sub="From first lecture to the courtroom — the origin story"
        />

        <div className="mt-16 md:mt-24 relative">
          {/* 1. Background Lines (Lower Z-Index) */}
          <div className="absolute left-[40px] top-0 bottom-0 w-px bg-gold-400/10 md:hidden z-3" />
          <motion.div
            className="absolute left-[40px] top-0 w-px bg-gold-400 md:hidden z-0"
            initial={{ height: "0%" }}
            whileInView={{ height: "75%" }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
            viewport={{ once: true }}
          />
          <div className="absolute top-10 left-0 right-0 h-px bg-gold-400/10 hidden md:block z-0" />
          <motion.div
            className="absolute top-10 left-0 h-px bg-gold-400 hidden md:block z-0"
            initial={{ width: "0%" }}
            whileInView={{ width: "62%" }}
            transition={{ duration: 1.6, ease: "easeInOut", delay: 0.4 }}
            viewport={{ once: true }}
          />

          {/* 2. Milestones Container (Higher Z-Index) */}
          <div className="relative z-10 flex flex-col md:flex-row justify-between gap-10 md:gap-4">
            {MILESTONES.map((m, i) => (
              <motion.div
                key={i}
                className="flex flex-row md:flex-col items-center md:items-center gap-6 md:gap-0"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.13 }}
                viewport={{ once: true }}
              >
                {/* Badge Wrapper: Added bg-navy-950 to hide the line behind it */}
                <div
                  className={`relative isolate z-20 w-20 h-20 rounded-full border-2 flex-shrink-0 flex items-center justify-center md:mb-4 transition-all ${
                    m.done
                      ? "border-gold-400 bg-[#0a1628] shadow-[0_0_24px_rgba(201,168,76,0.18)]"
                      : "border-cream/10 bg-[#0a1628]"
                  }`}
                >
                  <m.Icon
                    className={`relative z-10 w-7 h-7 ${m.done ? "text-gold-400" : "text-cream/20"}`}
                  />
                  {m.done && (
                    <motion.div
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      transition={{ delay: 0.45 + i * 0.13, type: "spring" }}
                      className="absolute -top-1 -right-1 bg-[#0a1628] rounded-full p-0.5 text-emerald-400 z-20"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </motion.div>
                  )}
                </div>

                {/* Text Content */}
                <div className="flex flex-col items-start md:items-center text-left md:text-center relative z-20">
                  <p
                    className={`text-sm font-bold font-mono tracking-wide ${m.done ? "text-gold-400" : "text-cream/30"}`}
                  >
                    {m.label}
                  </p>
                  <p
                    className={`text-xs mt-1 max-w-[160px] md:max-w-[100px] leading-tight ${m.done ? "text-cream/50" : "text-cream/20"}`}
                  >
                    {m.sub}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
