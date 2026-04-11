import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Send, Scale, Trash2 } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import PageWrapper from "../components/PageWrapper";
import { useLogInteraction } from "../hooks/useApi";

const STORAGE_KEY = "amicus-briefs";

// Persist briefs to localStorage (no backend model needed — it's a gift page)
const loadBriefs = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
};

const saveBriefs = (briefs) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(briefs));
};

const SAMPLE_BRIEFS = [
  {
    id: "sample-1",
    author: "The Court of Best Friends",
    role: "Amicus Curiae, Ride-or-Die Division",
    text: "We, the undersigned, hereby attest that the petitioner is among the most determined, brilliant, and occasionally chaotic individuals this court has ever witnessed. We file this brief in full support of her inevitable success.",
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
    emoji: "⚖️",
  },
  {
    id: "sample-2",
    author: "Anonymous Well-Wisher",
    role: "Friend of the Court, Coffee Funding Dept.",
    text: "I've watched you study through bad days, late nights, and every curveball thrown your way. You are going to be the kind of attorney that actually makes things right. This brief speaks for itself. Res ipsa loquitur.",
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    emoji: "✨",
  },
];

const EMOJIS = ["⚖️", "✨", "🎓", "📚", "☕", "🏆", "💛", "🌟"];

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      // Stagger only on first load
      delay: i * 0.05,
      type: "spring",
      stiffness: 260,
      damping: 20,
    },
  }),
  exit: {
    opacity: 0,
    scale: 0.9,
    x: -20, // Slide left slightly on delete for a "dismissed" feel
    transition: { duration: 0.2, ease: "easeOut" },
  },
};

export default function AmicusBriefPage() {
  const logInteraction = useLogInteraction();
  const [briefs, setBriefs] = useState(() => {
    const saved = loadBriefs();
    return saved.length > 0 ? saved : SAMPLE_BRIEFS;
  });

  const [author, setAuthor] = useState("");
  const [role, setRole] = useState("");
  const [text, setText] = useState("");
  const [emoji, setEmoji] = useState("⚖️");
  const [success, setSuccess] = useState(false);

  const handleSubmit = () => {
    if (!author.trim() || !text.trim()) return;

    const newBrief = {
      id: `brief-${Date.now()}`,
      author: author.trim(),
      role: role.trim() || "Friend of the Court",
      text: text.trim(),
      emoji,
      timestamp: new Date().toISOString(),
    };

    const updated = [newBrief, ...briefs];
    setBriefs(updated);
    saveBriefs(updated);

    logInteraction.mutate({
      type: "CUSTOM",
      metadata: { action: "AMICUS_BRIEF_FILED", author: newBrief.author },
    });

    // Reset
    setAuthor("");
    setRole("");
    setText("");
    setEmoji("⚖️");
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const handleDelete = (id) => {
    const updated = briefs.filter((b) => b.id !== id);
    setBriefs(updated);
    saveBriefs(updated);
  };

  return (
    <PageWrapper wide>
      <SectionHeader
        icon={MessageSquare}
        title="Amicus Brief"
        sub="Friends of the court may file statements of support below"
      />

      {/* Filing form */}
      <motion.div
        className="mt-12 p-7 rounded-2xl border border-gold-400/20 glass-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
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
              className="w-full glass-card border border-gold-400/20 rounded-xl px-4 py-3.5 text-cream text-base placeholder-cream/30 focus:outline-none focus:border-gold-400/50 font-serif"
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
              className="w-full glass-card border border-gold-400/20 rounded-xl px-4 py-3.5 text-cream text-base placeholder-cream/30 focus:outline-none focus:border-gold-400/50 font-serif"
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
            className="w-full glass-card border border-gold-400/20 rounded-xl px-4 py-3.5 text-cream text-base placeholder-cream/30 focus:outline-none focus:border-gold-400/50 font-serif resize-none"
          />
        </div>

        {/* Emoji picker */}
        <div className="mb-6">
          <label className="block text-cream/35 text-xs font-mono uppercase tracking-wider mb-2">
            Brief Seal
          </label>
          <div className="flex gap-2 flex-wrap">
            {EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => setEmoji(e)}
                className={`w-10 h-10 text-xl rounded-lg border transition-all ${
                  emoji === e
                    ? "border-gold-400/50 bg-gold-400/15 scale-110"
                    : "border-white/10 hover:border-gold-400/25 hover:bg-white/5"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <motion.button
            onClick={handleSubmit}
            disabled={!author.trim() || !text.trim()}
            className="flex items-center gap-2.5 px-7 py-3.5 bg-gold-400 text-navy-950 rounded-xl font-bold hover:bg-gold-300 disabled:opacity-40 transition-colors"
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
                ✓ Brief accepted by the court.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Filed briefs */}
      <div className="mt-10 space-y-4">
        <p className="text-cream/30 font-mono text-xs uppercase tracking-widest">
          {briefs.length} brief{briefs.length !== 1 ? "s" : ""} on record
        </p>

        <AnimatePresence mode="popLayout">
          {" "}
          {/* Add popLayout for smoother list shifts */}
          {briefs.map((brief, i) => (
            <motion.div
              key={brief.id}
              layout // Essential for smooth re-ordering
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                scale: 0.95,
                height: 0,
                marginBottom: 0,
                marginTop: 0,
                paddingTop: 0,
                paddingBottom: 0,
                overflow: "hidden",
              }}
              // CRITICAL: only apply delay to the initial entrance, not the exit or move
              transition={{
                type: "spring",
                stiffness: 500,
                damping: 30,
                mass: 1,
                opacity: { duration: 0.2 },
                layout: { duration: 0.3 },
                // This ensures the delay only happens when the page first loads
                default: { delay: i * 0.05 },
              }}
              className="group p-6 rounded-2xl border border-gold-400/15 glass-card hover:border-gold-400/25 transition-all"
            >
              <div className="flex items-start gap-4">
                {/* Emoji seal */}
                <div className="flex-shrink-0 w-12 h-12 rounded-full border border-gold-400/25 bg-gold-400/10 flex items-center justify-center text-2xl">
                  {brief.emoji}
                </div>

                <div className="flex-1 min-w-0">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <p className="text-cream font-display text-lg font-bold">
                        {brief.author}
                      </p>
                      <p className="text-gold-400/50 font-mono text-xs mt-0.5">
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
                        className="opacity-0 group-hover:opacity-100 text-cream/20 hover:text-red-400 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="h-px bg-gold-400/10 mb-4" />

                  {/* Statement */}
                  <blockquote className="font-serif text-cream/70 text-base italic leading-relaxed">
                    "{brief.text}"
                  </blockquote>

                  {/* Footer */}
                  <p className="text-cream/20 font-mono text-xs mt-4">
                    — Submitted to the Court of the Future, this day
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
}
