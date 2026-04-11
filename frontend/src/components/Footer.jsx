import { Scale } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-navy-950 border-t border-gold-400/10 py-14 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <div className="flex items-center justify-center gap-3 mb-5">
          <div className="h-px w-14 bg-gold-400/20" />
          <Scale className="w-4 h-4 text-gold-400/40" />
          <div className="h-px w-14 bg-gold-400/20" />
        </div>
        <p className="font-display text-gold-400/50 text-xs tracking-widest uppercase mb-4">
          Legal Disclaimer
        </p>
        <p className="text-cream/30 font-serif italic text-base leading-relaxed max-w-xl mx-auto">
          This webpage constitutes a binding contract of friendship, executed in good
          faith and digital confetti. Any attempt to deny receipt shall be met with
          vigorous objection. Enforceable wherever genuine affection is recognized as
          valid consideration. <em>Res ipsa loquitur.</em>
        </p>
        <p className="text-cream/15 font-mono text-xs mt-8">
          Lea &amp; Co. · All Rights Reserved · Admission to the Bar Pending
        </p>
      </div>
    </footer>
  );
}
