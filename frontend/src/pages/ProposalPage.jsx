import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  FileHeart,
  Gavel,
  Heart,
  ImagePlus,
  PenLine,
  Scale,
  Sparkles,
  Upload,
} from "lucide-react";
import { fireConfetti } from "../utils/constants";

const EXHIBITS = [
  {
    title: "Exhibit A",
    label: "Her laugh",
    copy: "Admitted into evidence as the quickest way to make an ordinary day feel lighter.",
    icon: Sparkles,
  },
  {
    title: "Exhibit B",
    label: "Her ambition",
    copy: "The record shows discipline, grace under pressure, and a future courtroom losing sleep.",
    icon: Scale,
  },
  {
    title: "Exhibit C",
    label: "The way I feel",
    copy: "Consistent, sincere, and no longer content to remain an unfiled pleading.",
    icon: FileHeart,
  },
];

const PLEDGES = [
  "I will be your peace between difficult pages.",
  "I will celebrate every win, tiny or historic.",
  "I will choose you with intention, not convenience.",
  "I will bring snacks, patience, and proper admiration.",
];

const LOVE_NOTES = [
  "Objection overruled. The heart may proceed.",
  "The court notes an unusual amount of smiling.",
  "Counsel appears deeply, hopelessly fond.",
  "Evidence strongly favors saying yes.",
];

function FloatingHearts() {
  const hearts = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: 4 + ((i * 17) % 92),
        delay: (i % 6) * 0.45,
        duration: 8 + (i % 5),
        size: 10 + (i % 4) * 5,
      })),
    [],
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {hearts.map((heart) => (
        <motion.div
          key={heart.id}
          className="absolute text-gold-400/20"
          style={{ left: `${heart.left}%`, bottom: -30, fontSize: heart.size }}
          animate={{ y: ["0vh", "-112vh"], opacity: [0, 0.45, 0], rotate: [0, 12, -8] }}
          transition={{
            duration: heart.duration,
            delay: heart.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Heart fill="currentColor" strokeWidth={0} />
        </motion.div>
      ))}
    </div>
  );
}

function ExhibitButton({ exhibit, active, opened, onClick }) {
  const Icon = exhibit.icon;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={`relative overflow-hidden rounded-lg border p-4 text-left transition-colors ${
        active
          ? "border-gold-400/50 bg-gold-400/10"
          : "border-gold-400/15 bg-navy-900/60 hover:border-gold-400/40"
      }`}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/25 bg-navy-950">
            <Icon className="h-4 w-4 text-gold-400" />
          </span>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-gold-400/60">
              {exhibit.title}
            </p>
            <p className="font-display text-lg font-bold text-cream">{exhibit.label}</p>
          </div>
        </div>
        {opened && <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-gold-400" />}
      </div>
    </motion.button>
  );
}

export default function ProposalPage() {
  const [activeExhibit, setActiveExhibit] = useState(0);
  const [opened, setOpened] = useState([0]);
  const [photoUrl, setPhotoUrl] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [noteIndex, setNoteIndex] = useState(0);
  const [noPos, setNoPos] = useState({ x: 0, y: 0, rotate: 0 });
  const fileInputRef = useRef(null);

  const unlocked = opened.length === EXHIBITS.length;
  const ActiveIcon = EXHIBITS[activeExhibit].icon;

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  const openExhibit = (index) => {
    setActiveExhibit(index);
    setOpened((current) => (current.includes(index) ? current : [...current, index]));
    setNoteIndex((current) => (current + 1) % LOVE_NOTES.length);
  };

  const handlePhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(URL.createObjectURL(file));
  };

  const moveNoButton = () => {
    setNoPos({
      x: (Math.random() - 0.5) * 260,
      y: (Math.random() - 0.5) * 120,
      rotate: (Math.random() - 0.5) * 18,
    });
    setNoteIndex((current) => (current + 1) % LOVE_NOTES.length);
  };

  const accept = () => {
    setAccepted(true);
    fireConfetti();
    window.setTimeout(fireConfetti, 550);
  };

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] overflow-hidden bg-navy-950">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(127,29,29,0.38),_transparent_48%),radial-gradient(ellipse_at_bottom_right,_rgba(201,168,76,0.12),_transparent_42%)]" />
      <div
        className="absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(201,168,76,0.24) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.24) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
      <FloatingHearts />

      <main className="relative z-10 mx-auto flex w-full max-w-[1700px] flex-col gap-10 px-5 py-10 md:px-8 md:py-14">
        <section className="grid min-h-[76vh] items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-3 rounded-full border border-gold-400/20 bg-navy-900/70 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.22em] text-gold-400/75">
              <Gavel className="h-4 w-4" />
              Petition for exclusive jurisdiction
            </div>

            <div>
              <h1 className="font-display text-5xl font-black leading-[0.95] text-cream sm:text-6xl lg:text-7xl">
                The case of
                <span className="block text-gold-400">me and you</span>
              </h1>
              <p className="mt-6 max-w-2xl font-serif text-xl leading-relaxed text-cream/72 md:text-2xl">
                I have prepared my brief, reviewed the evidence, and reached the only
                reasonable conclusion: I like you too much to keep pretending this is
                casual.
              </p>
            </div>

            <div className="rounded-lg border border-gold-400/15 bg-navy-900/70 p-5">
              <div className="mb-4 flex items-center justify-between gap-4 border-b border-gold-400/10 pb-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-gold-400/60">
                    Court observation
                  </p>
                  <p className="mt-1 font-serif text-lg italic text-cream/72">
                    {LOVE_NOTES[noteIndex]}
                  </p>
                </div>
                <PenLine className="h-5 w-5 flex-shrink-0 text-gold-400/70" />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {EXHIBITS.map((exhibit, index) => (
                  <ExhibitButton
                    key={exhibit.title}
                    exhibit={exhibit}
                    active={activeExhibit === index}
                    opened={opened.includes(index)}
                    onClick={() => openExhibit(index)}
                  />
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeExhibit}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mt-4 rounded-lg border border-gold-400/10 bg-navy-950/70 p-5"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-gold-400/10">
                      <ActiveIcon className="h-5 w-5 text-gold-400" />
                    </span>
                    <div>
                      <p className="font-display text-2xl font-bold text-cream">
                        {EXHIBITS[activeExhibit].label}
                      </p>
                      <p className="mt-2 text-lg leading-relaxed text-cream/66">
                        {EXHIBITS[activeExhibit].copy}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, scale: 0.96, rotate: 1 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="relative mx-auto w-full max-w-lg"
          >
            <div className="relative rounded-lg border border-gold-400/24 bg-[#f4ead8] p-4 text-navy-950 shadow-2xl shadow-black/30">
              <div className="absolute left-8 top-0 h-8 w-20 -translate-y-1/2 rotate-[-4deg] bg-gold-300/60" />
              <div className="absolute right-10 top-0 h-8 w-24 -translate-y-1/2 rotate-[5deg] bg-gold-300/50" />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="group relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-md border border-navy-950/10 bg-[#e8dcc5] transition-colors hover:bg-[#ead8ba]"
              >
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt="A personal sign asking the question"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex max-w-xs flex-col items-center px-6 text-center">
                    <Camera className="mb-4 h-12 w-12 text-navy-950/45" />
                    <p className="font-display text-3xl font-bold leading-tight text-navy-950">
                      Your sign photo
                    </p>
                    <p className="mt-3 font-serif text-lg leading-snug text-navy-950/60">
                      Add the picture of you holding the question right here.
                    </p>
                    <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-navy-950/15 px-4 py-2 font-mono text-xs uppercase tracking-widest text-navy-950/60">
                      <Upload className="h-4 w-4" />
                      Choose photo
                    </span>
                  </div>
                )}
                <span className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-navy-950 text-gold-400 opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                  <ImagePlus className="h-5 w-5" />
                </span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhoto}
                className="hidden"
              />

              <div className="mt-4 border-t border-navy-950/10 pt-4 text-center">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy-950/45">
                  Proposed evidence
                </p>
                <p className="font-display text-2xl font-bold text-navy-950">
                  Will you be my girlfriend?
                </p>
              </div>
            </div>
          </motion.aside>
        </section>

        <section className="mx-auto w-full max-w-5xl rounded-lg border border-gold-400/20 bg-navy-900/78 p-5 md:p-8">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/10">
                  <Heart className="h-5 w-5 text-gold-400" fill="currentColor" />
                </span>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-gold-400/60">
                    Terms of affection
                  </p>
                  <h2 className="font-display text-3xl font-bold text-cream">My promises</h2>
                </div>
              </div>

              <div className="mt-6 grid gap-3">
                {PLEDGES.map((pledge, index) => (
                  <motion.div
                    key={pledge}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    className="flex items-start gap-3 rounded-lg border border-gold-400/10 bg-navy-950/48 p-4"
                  >
                    <CheckCircle2 className="mt-1 h-5 w-5 flex-shrink-0 text-gold-400" />
                    <p className="text-lg leading-snug text-cream/72">{pledge}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="relative flex min-h-[360px] flex-col items-center justify-center overflow-hidden rounded-lg border border-gold-400/10 bg-navy-950/58 p-5 text-center">
              <AnimatePresence mode="wait">
                {accepted ? (
                  <motion.div
                    key="accepted"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-lg"
                  >
                    <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-gold-400/50 bg-gold-400/15">
                      <Heart className="h-10 w-10 text-gold-400" fill="currentColor" />
                    </div>
                    <p className="font-display text-5xl font-black text-gold-400">
                      Motion granted.
                    </p>
                    <p className="mt-4 text-xl leading-relaxed text-cream/72">
                      Officially, happily, ridiculously yours. This ruling is final,
                      celebrated, and immediately effective.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="question"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-xl"
                  >
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-gold-400/35 bg-gold-400/10">
                      <Gavel className="h-8 w-8 text-gold-400" />
                    </div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-gold-400/60">
                      Final question
                    </p>
                    <h2 className="mt-3 font-display text-4xl font-black leading-tight text-cream md:text-5xl">
                      So, Lea Charlotte Garcia...
                      <span className="block text-gold-400">
                        will you be my girlfriend?
                      </span>
                    </h2>
                    <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-cream/62">
                      {unlocked
                        ? "All exhibits have been reviewed. The record is ready."
                        : "Review all three exhibits first. I worked very hard on this brief."}
                    </p>

                    <div className="relative mt-8 flex h-28 items-center justify-center gap-5 overflow-visible">
                      <motion.button
                        type="button"
                        onClick={accept}
                        disabled={!unlocked}
                        className="z-10 inline-flex items-center gap-2 rounded-lg bg-gold-400 px-8 py-4 font-mono text-sm font-bold uppercase tracking-widest text-navy-950 shadow-lg shadow-gold-400/20 transition-all hover:bg-gold-300 disabled:cursor-not-allowed disabled:opacity-45"
                        whileHover={unlocked ? { scale: 1.05, y: -2 } : undefined}
                        whileTap={unlocked ? { scale: 0.96 } : undefined}
                      >
                        <Heart className="h-5 w-5" fill="currentColor" />
                        Yes
                      </motion.button>

                      <motion.button
                        type="button"
                        aria-label="No"
                        onClick={(event) => {
                          event.preventDefault();
                          moveNoButton();
                        }}
                        onHoverStart={moveNoButton}
                        onMouseEnter={moveNoButton}
                        onFocus={moveNoButton}
                        animate={noPos}
                        transition={{ type: "spring", stiffness: 310, damping: 16 }}
                        className="z-10 rounded-lg border border-rose-300/20 px-8 py-4 font-mono text-sm font-bold uppercase tracking-widest text-rose-200/55"
                      >
                        No
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
