import { motion } from "framer-motion";

// components/PageWrapper.jsx
export default function PageWrapper({ children, wide = false, background }) {
  return (
    <motion.div
      className="relative min-h-[calc(100vh-3.5rem)]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* 1. Full-bleed background layer */}
      <div className="absolute inset-0 z-0 overflow-hidden">{background}</div>

      {/* 2. Constrained content layer */}
      <div
        className={`relative z-10 mx-auto py-20 px-6 ${wide ? "max-w-4xl" : "max-w-2xl"}`}
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut", delay: 0.1 }}
        >
          {children}
        </motion.div>
      </div>
    </motion.div>
  );
}