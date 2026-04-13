import { Scale } from "lucide-react";

export default function Footer() {
  return (
    <footer
      className="relative py-14 px-6 overflow-hidden"
      style={{ background: "#060e1a" }}
    >
      {/* Gradient top border */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(201,168,76,0.3) 30%, rgba(201,168,76,0.5) 50%, rgba(201,168,76,0.3) 70%, transparent 100%)",
        }}
      />

      {/* Subtle bg radial */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 100%, rgba(201,168,76,0.03) 0%, transparent 70%)",
        }}
      />

      <div className="max-w-3xl mx-auto text-center relative">
        <div className="flex items-center justify-center gap-4 mb-5">
          <div
            className="h-px w-14"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(201,168,76,0.25))",
            }}
          />
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{
              background: "rgba(201,168,76,0.08)",
              border: "1px solid rgba(201,168,76,0.2)",
            }}
          >
            <Scale className="w-3.5 h-3.5 text-gold-400/50" />
          </div>
          <div
            className="h-px w-14"
            style={{
              background: "linear-gradient(270deg, transparent, rgba(201,168,76,0.25))",
            }}
          />
        </div>

        <p className="font-display text-gold-400/45 text-xs tracking-widest uppercase mb-4">
          Legal Disclaimer
        </p>
        <p className="text-cream/28 font-serif italic text-base leading-relaxed max-w-xl mx-auto">
          This webpage constitutes a binding contract of friendship, executed in good
          faith and digital confetti. Any attempt to deny receipt shall be met with
          vigorous objection. Enforceable wherever genuine affection is recognized as
          valid consideration. <em>Res ipsa loquitur.</em>
        </p>
        <p className="text-cream/14 font-mono text-xs mt-8">
          Cha &amp; Co. · All Rights Reserved · Admission to the Bar Pending
        </p>
      </div>
    </footer>
  );
}
