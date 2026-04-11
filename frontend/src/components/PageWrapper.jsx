import { motion } from "framer-motion";

export default function PageWrapper({ children, wide = false }) {
  return (
    <motion.div
      className="min-h-[calc(100vh-3.5rem)] py-20 px-6"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <div className={`mx-auto ${wide ? "max-w-4xl" : "max-w-2xl"}`}>{children}</div>
    </motion.div>
  );
}
