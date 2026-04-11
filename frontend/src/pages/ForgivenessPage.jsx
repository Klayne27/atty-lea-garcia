import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, CheckCircle2 } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import PageWrapper from "../components/PageWrapper";
import { useUIStore } from "../store/store";
import { useGrantForgiveness, useLogInteraction } from "../hooks/useApi";
import { fireConfetti } from "../utils/constants";

export default function ForgivenessPage() {
  const { forgivenessGranted, grantForgiveness } = useUIStore();
  const grantMutation = useGrantForgiveness();
  const logInteraction = useLogInteraction();

  const [denyPos, setDenyPos] = useState({ x: 0, y: 0 });

  const handleDenyHover = () => {
    setDenyPos({
      x: (Math.random() - 0.5) * 300,
      y: (Math.random() - 0.5) * 150,
    });
    logInteraction.mutate({ type: "FORGIVENESS_DENIED_ATTEMPT" });
  };

  const handleGrant = async () => {
    await grantMutation.mutateAsync();
    grantForgiveness();
    fireConfetti();
  };

  return (
    <PageWrapper>
      <SectionHeader
        icon={Heart}
        title="Motion to Forgive"
        sub="The People v. My Past Self · Case No. SORRY-2026"
      />

      <motion.div
        className="mt-12 p-8 rounded-2xl border border-gold-400/20 bg-navy-800/60"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {/* Case header */}
        <div className="mb-7 pb-6 border-b border-gold-400/10">
          <p className="text-gold-400/60 font-mono text-xs uppercase tracking-widest mb-1">
            Case No. SORRY-2024 · In Chambers
          </p>
          <p className="text-cream/25 font-mono text-xs">
            Filed in the Court of Good Intentions
          </p>
        </div>

        {/* Petition text */}
        <p className="font-serif text-cream/70 text-lg leading-relaxed italic">
          "Comes now the undersigned, humbly petitioning this court for a full and
          unconditional pardon for all prior offenses, including but not limited to: being
          annoying, that one time in March, and any unauthorized borrowing of snacks. The
          defense rests on the grounds of genuine affection and an irreversible track
          record of showing up."
        </p>

        <div className="mt-5 pt-5 border-t border-gold-400/10 flex justify-between text-xs font-mono text-cream/20">
          <span>Submitted in good faith</span>
          <span>With love, always</span>
        </div>

        {/* Action area */}
        <AnimatePresence mode="wait">
          {forgivenessGranted ? (
            <motion.div
              key="granted"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-10 text-center py-4"
            >
              <div className="w-16 h-16 rounded-full bg-gold-400/20 border-2 border-gold-400 flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 className="w-8 h-8 text-gold-400" />
              </div>
              <p className="text-gold-400 font-display text-3xl font-bold">
                MOTION GRANTED
              </p>
              <p className="text-cream/45 font-serif italic mt-3 text-base">
                The court accepts this peace offering. Peace has been restored to the
                realm.
              </p>
            </motion.div>
          ) : (
            <div
              key="pending"
              className="mt-10 flex items-center justify-center gap-24 relative h-16 overflow-visible"
            >
              <motion.button
                onClick={handleGrant}
                className="px-8 py-3.5 bg-gold-400 text-navy-950 rounded-xl font-bold text-base hover:bg-gold-300 transition-colors flex items-center gap-2.5"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                disabled={grantMutation.isPending}
              >
                <CheckCircle2 className="w-5 h-5" />
                Grant
              </motion.button>

              <motion.button
                className="px-8 py-3.5 border border-red-500/30 text-red-400/50 rounded-xl font-bold text-base cursor-not-allowed"
                animate={{ x: denyPos.x, y: denyPos.y }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                onHoverStart={handleDenyHover}
                onMouseEnter={handleDenyHover}
              >
                Deny
              </motion.button>
            </div>
          )}
        </AnimatePresence>
      </motion.div>
    </PageWrapper>
  );
}
