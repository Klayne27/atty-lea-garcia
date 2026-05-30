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
  Layers,
  Sparkles,
} from "lucide-react";

// ─── Site Identity ─────────────────────────────────────────────────────────────
export const SITE_NAME = "Cha & Co.";
export const SITE_TAGLINE = "Attorney-at-Law, Incoming";

// ─── Navigation ───────────────────────────────────────────────────────────────
export const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Scale },
  { to: "/docket", label: "Docket", icon: Gavel },
  // { to: "/countdown", label: "Countdown", icon: CalendarDays },
  { to: "/coffee", label: "Coffee", icon: Coffee },
  { to: "/study", label: "Study", icon: BookOpen },
  { to: "/latin", label: "Latin", icon: Layers },
  { to: "/vision", label: "Vision", icon: Star },
  { to: "/forgiveness", label: "Forgive", icon: Heart },

  // { to: "/objection", label: "Objection", icon: Volume2 },
  { to: "/amicus", label: "Amicus", icon: MessageSquare },
  { to: "/proposal", label: "Proposal", icon: Sparkles },
];

// ─── Flashcards ───────────────────────────────────────────────────────────────
export const FLASHCARDS = [
  {
    latin: "Actori Incumbit Onus Probandi",
    english:
      "The burden of proof lies upon the plaintiff. The person who asserts a claim must be the one to prove it.",
  },
  {
    latin: "Animus Possidendi",
    english:
      "The intention to possess. A key element in Property law for determining ownership through occupation.",
  },
  {
    latin: "Contra Bonos Mores",
    english:
      "Against good morals. Contracts or acts that are illegal because they violate the moral standards of society.",
  },
  {
    latin: "Cuius Est Solum, Ejus Est Usque Ad Coelum Et Ad Inferos",
    english:
      "Whoever owns the soil, it is theirs up to heaven and down to hell. A principle defining the vertical limits of land ownership.",
  },
  {
    latin: "De Minimis Non Curat Lex",
    english:
      "The law does not concern itself with trifles. Courts won't waste time on extremely minor or insignificant matters.",
  },
  {
    latin: "Delegatus Non Potest Delegare",
    english:
      "A delegate cannot delegate. An agent cannot pass on their representative authority to someone else without permission.",
  },
  {
    latin: "Ex Proprio Vigore",
    english:
      "By its own force. Used to describe laws or constitutional provisions that are self-executing without needing further legislation.",
  },
  {
    latin: "Functus Officio",
    english:
      "Having performed his office. A person or body whose authority has expired because the task has been completed.",
  },
  {
    latin: "Habeas Data",
    english:
      "You shall have the data. A remedy available to any person whose right to privacy in life, liberty, or security is violated by an information leak.",
  },
  {
    latin: "In Pari Delicto Potior Est Conditio Defendentis",
    english:
      "When both parties are equally at fault, the position of the defendant is stronger. The court will not help either side.",
  },
  {
    latin: "Inter Alios Res Gestae",
    english:
      "Things done between others. Evidence of acts or statements by third parties is generally not admissible against a litigant.",
  },
  {
    latin: "Ipso Facto",
    english:
      "By the fact itself. A result that occurs automatically as a direct consequence of an action.",
  },
  {
    latin: "Jus Disponendi",
    english:
      "The right of disposing. One of the core attributes of ownership—the right to sell, donate, or mortgage property.",
  },
  {
    latin: "Lex Loci Rei Sitae",
    english:
      "The law of the place where the property is situated. This law governs everything regarding real estate/land.",
  },
  {
    latin: "Lis Mota",
    english:
      "A lawsuit moved. Refers to the period after a controversy has arisen but before it goes to court.",
  },
  {
    latin: "Locus Standi",
    english:
      "A place of standing. The legal right or capacity of a specific person to appear in and bring an action to court.",
  },
  {
    latin: "Nemo Est Heres Viventis",
    english:
      "No one is the heir of a living person. You only become a legal heir once the person actually passes away.",
  },
  {
    latin: "Obiter Dicta",
    english:
      "Opinions of a judge which do not embody the resolution or determination of the court and are made without binding force.",
  },
  {
    latin: "Pendente Lite",
    english:
      "During the litigation. Refers to court orders (like support or injunctions) that remain in effect while the trial is ongoing.",
  },
  {
    latin: "Praesumptio Juris",
    english:
      "A presumption of law. A conclusion the law draws that must be accepted unless it is rebutted by evidence.",
  },
  {
    latin: "Pro Hac Vice",
    english:
      "For this occasion. Permission for a lawyer to practice in a specific jurisdiction for one particular case only.",
  },
  {
    latin: "Sine Qua Non",
    english:
      "Without which, nothing. An indispensable condition or an essential element of a case or contract.",
  },
  {
    latin: "Suis Juris",
    english:
      "Of one's own right. A person who has full legal capacity to manage their own affairs (not a minor or legally incapacitated).",
  },
  {
    latin: "Accusare Nemo Se Debet",
    english:
      "No one is bound to accuse himself. The basis for the constitutional right against self-incrimination.",
  },
  {
    latin: "Aequitas Nunquam Contravenes Legem",
    english:
      "Equity never contravenes the law. Equity fills the gaps where the law is silent; it does not override a clear statute.",
  },
  {
    latin: "Causa Proxima",
    english:
      "Proximate cause. That cause which, in natural and continuous sequence, produces an injury without which the result would not have occurred.",
  },
  {
    latin: "De Jure",
    english:
      "By right or by law. A state of affairs that is in accordance with law, as opposed to 'De Facto' (in fact/practice).",
  },
  {
    latin: "Delegata Potestas Non Potest Delegari",
    english:
      "A delegated power cannot be further delegated. A key principle in Administrative and Political law.",
  },
  {
    latin: "Ex Post Facto",
    english:
      "From a thing done afterward. A law that makes an act criminal after it was committed; strictly prohibited by the Constitution.",
  },
  {
    latin: "Expressio Unius Est Exclusio Alterius",
    english:
      "The express mention of one thing implies the exclusion of others. A common rule for interpreting statutes.",
  },
  {
    latin: "In Pari Materia",
    english:
      "Upon the same matter. Laws dealing with the same subject matter should be interpreted consistently with one another.",
  },
  {
    latin: "Lex Loci Celebrationis",
    english:
      "The law of the place of celebration. Used in Family Law to determine the validity of a marriage contract.",
  },
  {
    latin: "Lex Prospicit, Non Respicit",
    english:
      "The law looks forward, not backward. General rule: statutes are prospective in application unless retroactivity is clearly intended.",
  },
  {
    latin: "Mala In Se",
    english:
      "Wrong in itself. Acts that are inherently immoral or evil (e.g., murder), regardless of whether a law prohibits them.",
  },
  {
    latin: "Mala Prohibita",
    english:
      "Wrong because it is prohibited. Acts that are only illegal because a statute says so (e.g., illegal parking).",
  },
  {
    latin: "Nolle Prosequi",
    english:
      "To be unwilling to prosecute. A formal notice by a prosecutor that they are dropping a case.",
  },
  {
    latin: "Onus Probandi",
    english:
      "The burden of proof. The obligation of a party to provide evidence to prove their claim in court.",
  },
  {
    latin: "Quantum Meruit",
    english:
      "As much as he deserved. Used in Labor or Contract law to determine reasonable compensation when no fixed price was set.",
  },
  {
    latin: "Ratio Decidendi",
    english:
      "The reason for the decision. The core legal principle upon which a court's judgment is based.",
  },
  {
    latin: "Res Judicata",
    english:
      "A matter judged. A rule preventing the same parties from litigating the same issue once a final judgment has been made.",
  },
  {
    latin: "Ubi Lex Non Distinguit, Nec Nos Distinguere Debemos",
    english:
      "Where the law does not distinguish, we should not distinguish. A rule of statutory construction.",
  },
  {
    latin: "Ignorantia Legis Non Excusat",
    english:
      "Ignorance of the law excuses no one. Everyone is presumed to know the law once it is published and effective.",
  },
  {
    latin: "Dura Lex Sed Lex",
    english:
      "The law is harsh, but it is the law. The court's duty is to apply the law as written, regardless of personal sympathy.",
  },
  {
    latin: "Actus Me Invitus Factus Non Est Meus Actus",
    english:
      "An act done by me against my will is not my act. Often used as a defense in criminal law regarding duress or force.",
  },
  {
    latin: "Nemo Dat Quod Non Habet",
    english:
      "No one can give what he does not have. A fundamental rule in Sales and Property law regarding title ownership.",
  },
  {
    latin: "Pari Delicto",
    english:
      "In equal fault. When both parties are at fault, the court leaves them where it finds them; neither can seek relief.",
  },
  {
    latin: "Subpoena Duces Tecum",
    english:
      "Bring with you under penalty. A court order requiring a person to produce specific documents or evidence.",
  },
  {
    latin: "Falsus In Uno, Falsus In Omnibus",
    english:
      "False in one thing, false in everything. A principle used to impeach witness testimony if they are caught lying once.",
  },
  {
    latin: "Damnum Absque Injuria",
    english:
      "Damage without injury. Loss or harm occurred, but no legal right was violated, so no compensation is due.",
  },
  {
    latin: "Nullum Crimen, Nulla Poena Sine Lege",
    english:
      "There is no crime, there is no penalty, without a law. You cannot be punished for an act that wasn't illegal when committed.",
  },
  {
    latin: "Bona Fide",
    english:
      "In good faith. Acting with honest intent and without any design to defraud or take unfair advantage.",
  },
  {
    latin: "Lis Pendens",
    english:
      "A pending suit. A notice filed on a property title warning that the ownership is currently subject to litigation.",
  },
  {
    latin: "Mandamus",
    english:
      "We command. An extraordinary writ ordering a public officer to perform a duty required by law.",
  },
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
  {
    latin: "Salus Populi Est Suprema Lex",
    english:
      "The welfare of the people is the supreme law. The ultimate goal of the government and the law is the well-being of the public.",
  },
  {
    latin: "Par In Parem Non Habet Imperium",
    english:
      "An equal has no power over an equal. A principle in International Law where one sovereign state cannot exercise jurisdiction over another.",
  },
  {
    latin: "Ignorantia Legis Neminem Excusat",
    english:
      "Ignorance of the law excuses no one. Article 3 of the Philippine Civil Code—everyone is bound to comply with the law once it's effective.",
  },
  {
    latin: "Excreta Non Est Lex",
    english:
      "The exception proves the rule. If a specific exception exists, it confirms that the rule applies to all other cases.",
  },
  {
    latin: "Ubi Jus, Ibi Remedium",
    english:
      "Where there is a right, there is a remedy. If the law confers a right, it also provides a way to protect or recover that right.",
  },
  {
    latin: "Prima Facie",
    english:
      "At first sight. Evidence that is sufficient to establish a fact or raise a presumption unless disproved or rebutted.",
  },
  {
    latin: "Obiter Dictum",
    english:
      "Something said by the way. A judge's incidental expression of opinion which is not essential to the decision and not binding as precedent.",
  },
  {
    latin: "Inter Alios",
    english:
      "Among other things or among other persons. Used often in cases involving multiple parties or separate legal issues.",
  },
  {
    latin: "Actus Reus",
    english:
      "The guilty act. The physical element of a crime, which must be paired with Mens Rea (the guilty mind) for conviction.",
  },
  {
    latin: "Verba Legis",
    english:
      "The word of the law. A principle of statutory construction stating that if the law is clear, you must apply its literal meaning.",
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
  "Political Law",
  "Torts",
  "Criminal Law",
  "Civil Law",
  "Remedial Law",
  "Administrative Law",
  "Commercial Law",
  "Corporation Law",
  "Family Law",
  "Evidence",
  "Labor Law",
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
