import { motion } from "framer-motion";

export default function SectionHeader({ icon: Icon, title, sub }) {
  return (
    <motion.div
      className="relative z-[10] text-center mb-12"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      {/* Icon ring — gradient background */}
      <div
        className="inline-flex items-center justify-center w-14 h-14 rounded-full mb-5 text-gold-400"
        style={{
          background:
            "linear-gradient(135deg, rgba(201,168,76,0.18) 0%, rgba(201,168,76,0.06) 100%)",
          border: "1px solid rgba(201,168,76,0.35)",
          boxShadow: "0 0 24px rgba(201,168,76,0.08)",
        }}
      >
        <Icon className="w-6 h-6" />
      </div>

      <h2 className="font-display text-4xl md:text-5xl text-cream font-bold">{title}</h2>
      <p className="text-cream/50 font-serif italic mt-3 text-lg">{sub}</p>

      {/* Ornament */}
      <div className="flex items-center justify-center gap-3 mt-5">
        <div
          className="h-px w-16"
          style={{
            background: "linear-gradient(90deg, transparent, rgba(201,168,76,0.3))",
          }}
        />
        <div className="w-1.5 h-1.5 rounded-full bg-gold-400/50" />
        <div
          className="h-px w-16"
          style={{
            background: "linear-gradient(270deg, transparent, rgba(201,168,76,0.3))",
          }}
        />
      </div>
    </motion.div>
  );
}
