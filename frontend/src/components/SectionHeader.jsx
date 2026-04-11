import { motion } from "framer-motion";

export default function SectionHeader({ icon: Icon, title, sub }) {
  return (
    <motion.div
      className="text-center"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-gold-400/30 bg-gold-400/10 text-gold-400 mb-5">
        <Icon className="w-6 h-6" />
      </div>
      <h2 className="font-display text-4xl md:text-5xl text-cream font-bold">{title}</h2>
      <p className="text-cream/50 font-serif italic mt-3 text-lg">{sub}</p>
      <div className="flex items-center justify-center gap-3 mt-5">
        <div className="h-px w-16 bg-gold-400/20" />
        <div className="w-1.5 h-1.5 rounded-full bg-gold-400/40" />
        <div className="h-px w-16 bg-gold-400/20" />
      </div>
    </motion.div>
  );
}
