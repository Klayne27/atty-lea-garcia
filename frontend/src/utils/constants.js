import {
  Scale,
  Gavel,
  Coffee,
  BookOpen,
  Star,
  Heart,
  Volume2,
  CalendarDays,
  BookMarked,
  Trophy,
  MessageSquare,
} from "lucide-react";

// ─── Site Identity ─────────────────────────────────────────────────────────────
export const SITE_NAME = "Lea & Co.";
export const SITE_TAGLINE = "Counselor-at-Law, Incoming";

// ─── Navigation ───────────────────────────────────────────────────────────────
export const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Scale },
  { to: "/docket", label: "Docket", icon: Gavel },
  { to: "/countdown", label: "Countdown", icon: CalendarDays },
  { to: "/coffee", label: "Coffee", icon: Coffee },
  { to: "/latin", label: "Latin", icon: BookOpen },
  { to: "/vision", label: "Vision", icon: Star },
  { to: "/forgiveness", label: "Forgive", icon: Heart },
  { to: "/objection", label: "Objection", icon: Volume2 },
  { to: "/amicus", label: "Amicus", icon: MessageSquare },
];

// ─── Flashcards ───────────────────────────────────────────────────────────────
export const FLASHCARDS = [
  {
    latin: "Res Ipsa Loquitur",
    english:
      "The thing speaks for itself. The evidence is self-evident — no further argument required, Your Honor.",
  },
  {
    latin: "Habeas Corpus",
    english:
      "Produce the body. You cannot detain someone without lawful justification and a proper hearing.",
  },
  {
    latin: "Pro Bono Publico",
    english:
      "For the public good. Legal work performed without charge in service of justice.",
  },
  {
    latin: "Mens Rea",
    english:
      "Guilty mind. The intent or knowledge of wrongdoing required to establish criminal liability.",
  },
  {
    latin: "Amicus Curiae",
    english:
      "Friend of the court. A third party permitted to advise on matters of law when the court finds it useful.",
  },
  {
    latin: "In Loco Parentis",
    english:
      "In place of a parent. A legal responsibility to act as guardian in the parent's absence.",
  },
  {
    latin: "Caveat Emptor",
    english:
      "Buyer beware. The purchaser assumes the risk of quality — due diligence is the buyer's obligation.",
  },
  {
    latin: "Nolo Contendere",
    english:
      "I do not wish to contend. A plea accepting punishment without admitting guilt to the underlying charge.",
  },
  {
    latin: "Stare Decisis",
    english:
      "To stand by things decided. Courts are bound by precedent — consistency and predictability in the law.",
  },
  {
    latin: "Voir Dire",
    english:
      "To speak the truth. The preliminary examination of prospective jurors before trial.",
  },
];

// ─── Vision Quotes ────────────────────────────────────────────────────────────
export const QUOTES = [
  "The law is reason, free from passion — and you bring both to the table.",
  "Per Ardua Ad Astra. Through struggle to the stars. You are almost there.",
  "Justice is blind. She would still notice how hard you have worked.",
  "They said the bar was difficult. They did not say you were harder.",
  "Somewhere, a future client is waiting for the attorney only you can be.",
  "The courtroom has not seen anything yet. Neither has the world.",
];

// ─── Objection Buttons ────────────────────────────────────────────────────────
export const OBJECTIONS = [
  { label: "Objection!", bg: "#7F1D1D", accent: "#FCA5A5" },
  { label: "Sustained", bg: "#78350F", accent: "#FCD34D" },
  { label: "Overruled", bg: "#1E3A5F", accent: "#93C5FD" },
  { label: "Order!", bg: "#3B0764", accent: "#C4B5FD" },
  { label: "Hearsay!", bg: "#14532D", accent: "#86EFAC" },
  { label: "Relevance?", bg: "#7C2D12", accent: "#FDBA74" },
];

// ─── Journey Milestones ───────────────────────────────────────────────────────
export const MILESTONES = [
  { label: "Undergrad", sub: "The Origin Story", Icon: BookMarked, done: true },
  { label: "Law School", sub: "The Grind Arc", Icon: Scale, done: true },
  { label: "Graduation", sub: "The Glow-Up", Icon: Trophy, done: true },
  { label: "Bar Exam", sub: "The Final Boss", Icon: Gavel, done: false },
  { label: "Attorney", sub: "The Era Begins", Icon: Star, done: false },
];

// ─── Bar Exam Subjects ────────────────────────────────────────────────────────
export const STUDY_SUBJECTS = [
  "Constitutional Law",
  "Contracts",
  "Torts",
  "Criminal Law",
  "Civil Procedure",
  "Evidence",
  "Real Property",
  "Business Associations",
  "Conflict of Laws",
  "Family Law",
  "Wills & Trusts",
  "Administrative Law",
];

// ─── Utils ────────────────────────────────────────────────────────────────────
export const formatTime = (s) => {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

export const getDaysUntil = (dateStr) => {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
};

export const fireConfetti = () => {
  import("canvas-confetti").then(({ default: confetti }) => {
    const colors = ["#C9A84C", "#1B2A4A", "#F5F0E8", "#D4AF37"];
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors });
    setTimeout(
      () =>
        confetti({
          particleCount: 80,
          spread: 120,
          origin: { y: 0.4 },
          colors,
          angle: 60,
        }),
      300,
    );
    setTimeout(
      () =>
        confetti({
          particleCount: 80,
          spread: 120,
          origin: { y: 0.4 },
          colors,
          angle: 120,
        }),
      600,
    );
  });
};
