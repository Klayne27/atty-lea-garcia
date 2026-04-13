import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Music2, Volume2, VolumeX, ChevronDown } from "lucide-react";
import { useMusic, TRACK } from "../context/MusicContext";

export default function FloatingPlayer() {
  const {
    isPlaying,
    currentTime,
    duration,
    volume,
    loaded,
    togglePlay,
    handleSeek,
    handleVolume,
    handleUnmuteClick,
    fmt,
  } = useMusic();

  const [expanded, setExpanded] = useState(false);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const isMuted = volume === 0;

  return (
    <motion.div
      className="fixed bottom-5 right-5 z-50 origin-bottom-right"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 0.6 }}
    >
      <motion.div
        layout // This is the magic prop for smooth size changes
        className="rounded-2xl overflow-hidden relative shadow-2xl"
        style={{
          background:
            "linear-gradient(135deg, rgba(6,14,26,0.96) 0%, rgba(15,32,64,0.94) 100%)",
          border: "1px solid rgba(201,168,76,0.22)",
          backdropFilter: "blur(16px)",
          // Remove manual width and transition: "width"
        }}
      >
        {/* Top shimmer line */}
        <div
          className="absolute top-0 left-0 right-0 h-px pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(201,168,76,0.4) 50%, transparent)",
          }}
        />

        <AnimatePresence mode="wait">
          {!expanded ? (
            /* ── Collapsed Pill ── */
            <motion.button
              key="collapsed"
              layoutId="player-content" // Matches IDs to transition elements smoothly
              onClick={() => setExpanded(true)}
              className="flex items-center gap-2.5 px-4 py-3 whitespace-nowrap"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div
                className="relative w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #C9A84C, #D4AF37)" }}
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlay();
                }}
              >
                {isPlaying && (
                  <motion.div
                    className="absolute inset-0 rounded-full"
                    style={{ border: "1.5px solid rgba(201,168,76,0.6)" }}
                    animate={{ scale: 1.6, opacity: 0 }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                {isPlaying ? (
                  <Pause className="w-3 h-3 text-navy-950" />
                ) : (
                  <Play className="w-3 h-3 text-navy-950 ml-0.5" />
                )}
              </div>

              <div className="flex flex-col items-start leading-none pr-2">
                <span className="text-cream/80 font-serif italic text-xs">
                  {TRACK.title}
                </span>
                {isMuted && (
                  <span className="text-gold-400/50 font-mono text-[9px] uppercase mt-0.5">
                    muted
                  </span>
                )}
              </div>

              <ChevronDown className="w-3 h-3 text-cream/25 rotate-[-90deg]" />
            </motion.button>
          ) : (
            /* ── Expanded Panel ── */
            <motion.div
              key="expanded"
              layoutId="player-content"
              className="px-4 pt-4 pb-3 w-[280px]"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5">
                  <Music2 className="w-3 h-3 text-gold-400/60" />
                  <span className="text-cream/80 font-serif italic text-xs">
                    {TRACK.title}
                  </span>
                </div>
                <button
                  onClick={() => setExpanded(false)}
                  className="p-1 -mr-1 text-cream/25 hover:text-cream/60 transition-colors"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <motion.button
                  onClick={togglePlay}
                  className="relative flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center bg-gold-400"
                  style={{ background: "linear-gradient(135deg, #C9A84C, #D4AF37)" }}
                >
                  {isPlaying ? (
                    <Pause className="w-3.5 h-3.5 text-navy-950" />
                  ) : (
                    <Play className="w-3.5 h-3.5 text-navy-950 ml-0.5" />
                  )}
                </motion.button>

                <div className="flex-1">
                  <div className="relative h-1 bg-gold-400/10 rounded-full mb-1">
                    <div
                      className="h-full bg-gold-400 rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                    <input
                      type="range"
                      min={0}
                      max={duration || 100}
                      value={currentTime}
                      onChange={(e) => handleSeek(parseFloat(e.target.value))}
                      className="absolute inset-0 w-full opacity-0 cursor-pointer"
                    />
                  </div>
                  <div className="flex justify-between text-[9px] font-mono text-cream/25">
                    <span>{fmt(currentTime)}</span>
                    <span>{fmt(duration)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 mt-3">
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-gold-400/50" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-cream/30" />
                )}
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={volume}
                  onChange={(e) => handleVolume(parseFloat(e.target.value))}
                  className="flex-1 h-1 accent-gold-400"
                />
                <span className="text-cream/20 font-mono text-[9px] w-6 text-right">
                  {Math.round(volume * 100)}%
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
