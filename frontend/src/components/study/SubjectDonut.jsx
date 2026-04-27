import { RadialBarChart, RadialBar, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";

/**
 * SubjectDonut
 * Renders a radial (donut) chart for a single subject's completion.
 *
 * @param {{ name, color, percent, completed, total, pending }} subject
 * @param {number} size - height of the chart container (default 140)
 */
export default function SubjectDonut({ subject, size = 140 }) {
  const { color, percent, completed, total } = subject;

  const data = [{ name: "completed", value: percent, fill: color }];

  return (
    <div className="relative" style={{ height: size }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="62%"
          outerRadius="82%"
          startAngle={90}
          endAngle={-270}
          data={data}
          barSize={10}
        >
          <RadialBar
            dataKey="value"
            cornerRadius={6}
            background={{ fill: "rgba(255,255,255,0.04)" }}
            isAnimationActive
            animationBegin={200}
            animationDuration={1200}
            animationEasing="ease-out"
          />
        </RadialBarChart>
      </ResponsiveContainer>

      {/* Center label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <motion.span
          className="font-display text-2xl font-bold"
          style={{ color }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          {percent}%
        </motion.span>
        <span className="text-cream/35 font-mono text-[10px] mt-0.5">
          {completed}/{total}
        </span>
      </div>
    </div>
  );
}
