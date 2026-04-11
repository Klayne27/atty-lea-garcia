import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, BarChart3 } from "lucide-react";
import { useAdminSummary } from "../hooks/useApi";

export default function AdminView() {
  const { data: summary, isLoading, refetch } = useAdminSummary();
  const [show, setShow] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!show ? (
        <button
          onClick={() => setShow(true)}
          title="Dev View"
          className="p-2.5 rounded-full bg-navy-800 border border-gold-400/20 text-gold-400/30 hover:text-gold-400 hover:border-gold-400/40 transition-colors"
        >
          <Eye className="w-4 h-4" />
        </button>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="w-80 max-h-[72vh] overflow-y-auto bg-navy-950 border border-gold-400/20 rounded-2xl shadow-2xl shadow-black/60"
        >
          {/* Header */}
          <div className="sticky top-0 bg-navy-950 px-5 py-4 border-b border-gold-400/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-gold-400" />
              <span className="text-gold-400 font-mono text-xs font-bold uppercase tracking-wider">
                Dev Panel
              </span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => refetch()}
                className="text-cream/30 hover:text-cream text-xs font-mono transition-colors"
              >
                refresh
              </button>
              <button
                onClick={() => setShow(false)}
                className="text-cream/30 hover:text-cream transition-colors"
              >
                <EyeOff className="w-4 h-4" />
              </button>
            </div>
          </div>

          {isLoading ? (
            <p className="p-5 text-cream/30 font-mono text-xs">Loading...</p>
          ) : (
            <div className="p-5 space-y-5 font-mono text-xs">
              {/* Overview */}
              <div>
                <p className="text-gold-400/80 font-bold mb-2 uppercase tracking-wider text-[10px]">
                  Overview
                </p>
                <div className="space-y-1.5 text-cream/55">
                  {[
                    ["Page Visits", summary?.overview?.totalPageVisits, "text-gold-400"],
                    [
                      "Objections",
                      summary?.overview?.totalObjectionClicks,
                      "text-red-400",
                    ],
                    [
                      "Coffee Credits",
                      summary?.overview?.coffeeCredits,
                      "text-yellow-400",
                    ],
                    [
                      "Forgiveness",
                      summary?.overview?.forgivenessStatus,
                      summary?.overview?.forgivenessStatus === "GRANTED"
                        ? "text-emerald-400"
                        : "text-orange-400",
                    ],
                    ["Docket", summary?.overview?.docketProgress, "text-blue-400"],
                  ].map(([label, val, cls]) => (
                    <div key={label} className="flex justify-between">
                      <span>{label}</span>
                      <span className={cls}>{val ?? "—"}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interaction breakdown */}
              <div>
                <p className="text-gold-400/80 font-bold mb-2 uppercase tracking-wider text-[10px]">
                  Breakdown
                </p>
                <div className="space-y-1">
                  {summary?.interactionBreakdown?.map((item, i) => (
                    <div key={i} className="flex justify-between text-cream/45">
                      <span className="truncate">{item._id}</span>
                      <span className="text-gold-400 ml-2">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent */}
              <div>
                <p className="text-gold-400/80 font-bold mb-2 uppercase tracking-wider text-[10px]">
                  Recent
                </p>
                <div className="space-y-1.5">
                  {summary?.recentInteractions?.slice(0, 6).map((item, i) => (
                    <div key={i} className="text-cream/35">
                      <span className="text-blue-400/80">{item.type}</span>
                      <span className="ml-2 text-cream/20">
                        {new Date(item.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
