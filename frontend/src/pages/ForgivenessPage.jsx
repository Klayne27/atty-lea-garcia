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
    setDenyPos({ x: (Math.random() - 0.5) * 300, y: (Math.random() - 0.5) * 150 });
    logInteraction.mutate({ type: "FORGIVENESS_DENIED_ATTEMPT" });
  };

  const handleGrant = async () => {
    await grantMutation.mutateAsync();
    grantForgiveness();
    fireConfetti();
  };

  return (
    <PageWrapper bgClassName="bg-navy-950" background={
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 70% 55% at 50% 0%, rgba(35,8,12,0.9) 0%, transparent 65%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 50% 40% at 15% 85%, rgba(201,168,76,0.05) 0%, transparent 55%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 40% 35% at 85% 20%, rgba(180,60,80,0.05) 0%, transparent 55%)",
          }}
        />
        {/* Heartbeat line */}
        <svg
          className="absolute bottom-16 left-0 right-0 w-full opacity-[0.045]"
          height="60"
          viewBox="0 0 800 60"
          preserveAspectRatio="none"
        >
          <path
            d="M0,30 L150,30 L180,10 L210,50 L240,5 L270,55 L300,30 L800,30"
            stroke="#C9A84C"
            strokeWidth="1.5"
            fill="none"
          />
        </svg>
      </div>
    }
    >

      <SectionHeader
        icon={Heart}
        title="Motion to Forgive"
        sub="The People v. My Past Self · Case No. SORRY-2026"
      />

      {/* ── Petition card ── */}
      <motion.div
        className="mt-12 rounded-2xl relative overflow-hidden"
        style={{ border: "1px solid rgba(201,168,76,0.22)" }}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {/* Card gradient background */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(160deg, rgba(35,8,12,0.55) 0%, rgba(15,32,64,0.78) 40%, rgba(6,14,26,0.92) 100%)",
          }}
        />
        {/* Top gold line */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "1px",
            background:
              "linear-gradient(90deg, transparent, rgba(201,168,76,0.55) 50%, transparent)",
          }}
        />
        {/* Court seal watermark */}
        <div
          style={{ position: "absolute", right: "1.5rem", top: "1.5rem", opacity: 0.04 }}
        >
          <svg width="80" height="80" viewBox="0 0 80 80">
            <circle
              cx="40"
              cy="40"
              r="36"
              fill="none"
              stroke="#C9A84C"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <circle cx="40" cy="40" r="28" fill="none" stroke="#C9A84C" strokeWidth="1" />
            <text
              x="40"
              y="37"
              textAnchor="middle"
              fill="#C9A84C"
              fontSize="7"
              fontFamily="serif"
            >
              COURT
            </text>
            <text
              x="40"
              y="47"
              textAnchor="middle"
              fill="#C9A84C"
              fontSize="7"
              fontFamily="serif"
            >
              SEAL
            </text>
          </svg>
        </div>

        <div className="relative p-8">
          {/* Case header */}
          <div
            className="mb-7 pb-6"
            style={{ borderBottom: "1px solid rgba(201,168,76,0.12)" }}
          >
            <p className="text-gold-400/60 font-mono text-xs uppercase tracking-widest mb-1">
              Case No. SORRY-2026 · In Chambers
            </p>
            <p className="text-cream/25 font-mono text-xs">
              Filed in the Court of Good Intentions
            </p>
          </div>

          {/* Petition text */}
          <p className="font-serif text-cream/70 text-lg leading-relaxed italic">
            "Comes now the undersigned, humbly petitioning this court for a full and
            unconditional pardon for all prior offenses, including but not limited to:
            being annoying, that one time while watching Tangled, and any uncalled for
            friendly banter. The defense rests on the grounds of genuine affection and an
            irreversible track record of showing up."
          </p>

          <div
            className="mt-5 pt-5 flex justify-between text-xs font-mono text-cream/22"
            style={{ borderTop: "1px solid rgba(201,168,76,0.1)" }}
          >
            <span>Submitted in good faith</span>
            <span>With love, Wayne</span>
          </div>

          {/* ── Action buttons ── */}
          <AnimatePresence mode="wait">
            {forgivenessGranted ? (
              <motion.div
                key="granted"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-10 text-center py-4"
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(201,168,76,0.2), rgba(201,168,76,0.06))",
                    border: "2px solid rgba(201,168,76,0.7)",
                    boxShadow: "0 0 30px rgba(201,168,76,0.18)",
                  }}
                >
                  <CheckCircle2 className="w-8 h-8 text-gold-400" />
                </div>
                <p
                  className="text-gold-400 font-display text-3xl font-bold"
                  style={{ textShadow: "0 0 30px rgba(201,168,76,0.3)" }}
                >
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
                  className="flex items-center gap-2.5 px-8 py-3.5 rounded-xl font-bold text-base text-navy-950 transition-all hover:brightness-110"
                  style={{
                    background: "linear-gradient(135deg, #C9A84C 0%, #D4AF37 100%)",
                    boxShadow: "0 4px 20px rgba(201,168,76,0.25)",
                  }}
                  whileHover={{
                    scale: 1.04,
                    boxShadow: "0 6px 28px rgba(201,168,76,0.4)",
                  }}
                  whileTap={{ scale: 0.96 }}
                  disabled={grantMutation.isPending}
                >
                  <CheckCircle2 className="w-5 h-5" />
                  Grant
                </motion.button>

                <motion.button
                  className="px-8 py-3.5 rounded-xl font-bold text-base cursor-not-allowed"
                  style={{
                    border: "1px solid rgba(239,68,68,0.25)",
                    color: "rgba(252,165,165,0.45)",
                  }}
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
        </div>
      </motion.div>
    </PageWrapper>
  );
}
