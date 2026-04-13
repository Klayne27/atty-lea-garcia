import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Send, Scale, Trash2 } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import PageWrapper from "../components/PageWrapper";
import { useLogInteraction } from "../hooks/useApi";

const STORAGE_KEY = "amicus-briefs";

const loadBriefs = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
};
const saveBriefs = (briefs) => localStorage.setItem(STORAGE_KEY, JSON.stringify(briefs));

const SAMPLE_BRIEFS = [
  {
    id: "sample-1",
    author: "The Court of Best Friends",
    role: "Amicus Curiae, Ride-or-Die Division",
    text: "We, the undersigned, hereby attest that the petitioner is among the most determined, brilliant, and occasionally chaotic individuals this court has ever witnessed. We file this brief in full support of her inevitable success.",
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
    accent: "rgba(201,168,76,0.75)",
  },
  {
    id: "sample-2",
    author: "Anonymous Well-Wisher",
    role: "Friend of the Court, Coffee Funding Dept.",
    text: "I've watched you study through bad days, late nights, and every curveball thrown your way. You are going to be the kind of attorney that actually makes things right. This brief speaks for itself. Res ipsa loquitur.",
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    accent: "rgba(96,165,250,0.75)",
  },
];

// Six accent swatches — solid colors rendered as gradient circles
const ACCENTS = [
  { value: "rgba(201,168,76,0.75)", solid: "#C9A84C" },
  { value: "rgba(96,165,250,0.75)", solid: "#60A5FA" },
  { value: "rgba(167,139,250,0.75)", solid: "#A78BFA" },
  { value: "rgba(52,211,153,0.75)", solid: "#34D399" },
  { value: "rgba(251,146,60,0.75)", solid: "#FB923C" },
  { value: "rgba(244,114,182,0.75)", solid: "#F472B6" },
];

const accentToFill = (a) => a?.replace("0.75)", "0.12)") ?? "rgba(201,168,76,0.12)";
const accentToBorder = (a) => a?.replace("0.75)", "0.38)") ?? "rgba(201,168,76,0.38)";
const accentToColor = (a) => a?.replace("0.75)", "1)") ?? "#C9A84C";
const accentToLabel = (a) => a?.replace("0.75)", "0.55)") ?? "rgba(201,168,76,0.55)";

// Shared input style
const inputStyle = {
  background: "rgba(6,14,26,0.72)",
  border: "1px solid rgba(201,168,76,0.18)",
};
const onFocus = (e) => (e.target.style.borderColor = "rgba(201,168,76,0.5)");
const onBlur = (e) => (e.target.style.borderColor = "rgba(201,168,76,0.18)");

export default function AmicusBriefPage() {
  const logInteraction = useLogInteraction();
  const [briefs, setBriefs] = useState(() => {
    const s = loadBriefs();
    return s.length ? s : SAMPLE_BRIEFS;
  });
  const [author, setAuthor] = useState("");
  const [role, setRole] = useState("");
  const [text, setText] = useState("");
  const [accent, setAccent] = useState(ACCENTS[0].value);
  const [success, setSuccess] = useState(false);

  const handleSubmit = () => {
    if (!author.trim() || !text.trim()) return;
    const newBrief = {
      id: `brief-${Date.now()}`,
      author: author.trim(),
      role: role.trim() || "Friend of the Court",
      text: text.trim(),
      accent,
      timestamp: new Date().toISOString(),
    };
    const updated = [newBrief, ...briefs];
    setBriefs(updated);
    saveBriefs(updated);
    logInteraction.mutate({
      type: "CUSTOM",
      metadata: { action: "AMICUS_BRIEF_FILED", author: newBrief.author },
    });
    setAuthor("");
    setRole("");
    setText("");
    setAccent(ACCENTS[0].value);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const handleDelete = (id) => {
    const updated = briefs.filter((b) => b.id !== id);
    setBriefs(updated);
    saveBriefs(updated);
  };

  return (
    <PageWrapper
      wide
      bgClassName="bg-navy-950"
      background={
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse 75% 55% at 85% 5%, rgba(10,22,40,0.95) 0%, transparent 65%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse 50% 40% at 5% 95%, rgba(201,168,76,0.04) 0%, transparent 55%)",
            }}
          />
          {/* Ruled lines */}
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: `${8 + i * 9}%`,
                height: "1px",
                background: "rgba(201,168,76,0.018)",
              }}
            />
          ))}
          {/* Corner ornament */}
          <svg
            className="absolute top-6 right-6 opacity-[0.06]"
            width="60"
            height="60"
            viewBox="0 0 60 60"
          >
            <path d="M5 5 L55 5 L55 55" fill="none" stroke="#C9A84C" strokeWidth="1.5" />
            <path
              d="M5 5 L5 55 L55 55"
              fill="none"
              stroke="#C9A84C"
              strokeWidth="0.5"
              strokeDasharray="3 3"
            />
          </svg>
        </div>
      }
    >
      <SectionHeader
        icon={MessageSquare}
        title="Amicus Brief"
        sub="Friends of the court may file statements of support below"
      />

      {/* ── Filing form ── */}
      <motion.div
        className="mt-12 rounded-2xl relative overflow-hidden"
        style={{ border: "1px solid rgba(201,168,76,0.2)" }}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(160deg, rgba(10,22,40,0.9) 0%, rgba(15,32,64,0.8) 50%, rgba(6,14,26,0.96) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "1px",
            background:
              "linear-gradient(90deg, transparent, rgba(201,168,76,0.5) 50%, transparent)",
          }}
        />

        <div className="relative p-7">
          <div className="flex items-center gap-2 mb-6">
            <Scale className="w-4 h-4 text-gold-400" />
            <p className="text-gold-400 font-mono text-xs uppercase tracking-widest">
              File a Brief
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-cream/35 text-xs font-mono uppercase tracking-wider mb-2">
                Your Name *
              </label>
              <input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. The Moot Court Squad"
                className="w-full rounded-xl px-4 py-3.5 text-cream text-base placeholder-cream/25 focus:outline-none font-serif transition-all"
                style={inputStyle}
                onFocus={onFocus}
                onBlur={onBlur}
              />
            </div>
            <div>
              <label className="block text-cream/35 text-xs font-mono uppercase tracking-wider mb-2">
                Your Title / Relationship
              </label>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Chief Hype Officer"
                className="w-full rounded-xl px-4 py-3.5 text-cream text-base placeholder-cream/25 focus:outline-none font-serif transition-all"
                style={inputStyle}
                onFocus={onFocus}
                onBlur={onBlur}
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-cream/35 text-xs font-mono uppercase tracking-wider mb-2">
              Your Statement *
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              placeholder="Comes now the undersigned, in full support of the petitioner's inevitable triumph..."
              className="w-full rounded-xl px-4 py-3.5 text-cream text-base placeholder-cream/25 focus:outline-none font-serif resize-none transition-all"
              style={inputStyle}
              onFocus={onFocus}
              onBlur={onBlur}
            />
          </div>

          {/* Accent swatch picker */}
          <div className="mb-6">
            <label className="block text-cream/35 text-xs font-mono uppercase tracking-wider mb-3">
              Brief Accent
            </label>
            <div className="flex gap-3">
              {ACCENTS.map(({ value, solid }) => (
                <button
                  key={value}
                  onClick={() => setAccent(value)}
                  className="w-8 h-8 rounded-full transition-all"
                  style={{
                    background: `radial-gradient(circle at 35% 35%, ${solid}cc, ${solid}77)`,
                    transform: accent === value ? "scale(1.3)" : "scale(1)",
                    boxShadow: accent === value ? `0 0 14px ${solid}99` : "none",
                    border:
                      accent === value
                        ? "2px solid rgba(255,255,255,0.45)"
                        : "2px solid transparent",
                  }}
                  title={solid}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <motion.button
              onClick={handleSubmit}
              disabled={!author.trim() || !text.trim()}
              className="flex items-center gap-2.5 px-7 py-3.5 rounded-xl font-bold text-navy-950 disabled:opacity-40 transition-all hover:brightness-110"
              style={{ background: "linear-gradient(135deg, #C9A84C 0%, #D4AF37 100%)" }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Send className="w-4 h-4" />
              File Brief
            </motion.button>

            <AnimatePresence>
              {success && (
                <motion.p
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-emerald-400 font-mono text-sm"
                >
                  Brief accepted by the court.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* ── Filed briefs ── */}
      <div className="mt-10 space-y-4">
        <p className="text-cream/25 font-mono text-xs uppercase tracking-widest">
          {briefs.length} brief{briefs.length !== 1 ? "s" : ""} on record
        </p>

        <AnimatePresence mode="popLayout">
          {briefs.map((brief, i) => (
            <motion.div
              key={brief.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, height: 0, overflow: "hidden" }}
              transition={{
                type: "spring",
                stiffness: 500,
                damping: 30,
                default: { delay: i * 0.04 },
              }}
              className="group rounded-2xl relative overflow-hidden transition-all"
              style={{
                border: "1px solid rgba(201,168,76,0.14)",
                borderLeft: `3px solid ${brief.accent || "rgba(201,168,76,0.6)"}`,
              }}
            >
              {/* Card gradient */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(135deg, rgba(15,32,64,0.82) 0%, rgba(6,14,26,0.94) 100%)",
                }}
              />
              {/* Top accent sheen */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "1px",
                  background: `linear-gradient(90deg, ${brief.accent || "rgba(201,168,76,0.4)"} 0%, transparent 65%)`,
                }}
              />

              <div className="relative p-6">
                <div className="flex items-start gap-4">
                  {/* Accent circle */}
                  <div
                    className="flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center"
                    style={{
                      background: accentToFill(brief.accent),
                      border: `1px solid ${accentToBorder(brief.accent)}`,
                    }}
                  >
                    <Scale
                      className="w-4 h-4"
                      style={{ color: accentToColor(brief.accent) }}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <p className="text-cream font-display text-lg font-bold">
                          {brief.author}
                        </p>
                        <p
                          className="font-mono text-xs mt-0.5"
                          style={{ color: accentToLabel(brief.accent) }}
                        >
                          {brief.role}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <p className="text-cream/20 font-mono text-xs">
                          {new Date(brief.timestamp).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                        <button
                          onClick={() => handleDelete(brief.id)}
                          className="opacity-0 group-hover:opacity-100 transition-all text-cream/20 hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Divider */}
                    <div
                      className="h-px mb-4"
                      style={{
                        background: `linear-gradient(90deg, ${brief.accent?.replace("0.75)", "0.18)") || "rgba(201,168,76,0.15)"}, transparent)`,
                      }}
                    />

                    <blockquote className="font-serif text-cream/70 text-base italic leading-relaxed">
                      "{brief.text}"
                    </blockquote>

                    <p className="text-cream/18 font-mono text-xs mt-4">
                      — Submitted to the Court of the Future, this day
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
}
