import ProgressRing from "./ProgressRing";
import { motion } from "framer-motion";

/**
 * SubjectDonut
 * Now using the reliable ProgressRing logic for consistent UI
 */
export default function SubjectDonut({ subject, size = 120 }) {
  const { color, percent, completed, total } = subject;

  return (
    <div className="relative flex justify-center items-center" style={{ height: size }}>
      <ProgressRing percent={percent} color={color} size={size} strokeWidth={8}>
        {/* Center label matching your aesthetic */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <motion.span
            className="font-display text-2xl font-bold"
            style={{ color }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            {percent}%
          </motion.span>
          <span className="text-cream/35 font-mono text-[10px] mt-0.5">
            {completed}/{total}
          </span>
        </div>
      </ProgressRing>
    </div>
  );
}
