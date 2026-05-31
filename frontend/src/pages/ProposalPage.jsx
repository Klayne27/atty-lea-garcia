import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  FileHeart,
  Gavel,
  Heart,
  ImagePlus,
  PenLine,
  Scale,
  Sparkles,
} from "lucide-react";
import { ImageLightbox } from "../components/ImageLightbox";
import { fireConfetti } from "../utils/constants";
import { useEffect } from "react";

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
    copy: "The record shows discipline, grace under pressure, and unwavering dedication to her dreams.",
    icon: Scale,
  },
  {
    title: "Exhibit C",
    label: "The way I feel",
    copy: "Consistent, sincere, and no longer content to remain an unfiled pleading.",
    icon: FileHeart,
  },
  // {
  //   title: "Exhibit D", // Change grid to sm:grid-cols-4 if you add this
  //   label: "The Record",
  //   copy: "Logging over 600 hours together on Discord, sharing space, silent focuses, and endless support. The foundation is built on rock-solid partnership.",
  //   icon: Clock, // Import Clock from lucide-react
  // },
];

const PLEDGES = [
  "I will be your peace between difficult pages.",
  "I will celebrate every win, tiny or historic.",
  "I will choose you with intention, not convenience.",
  "I will bring snacks, patience, and proper admiration.",
  "I will be your steady constant, no matter how chaotic life gets.",
];

const LOVE_NOTES = [
  "Objection overruled. The heart may proceed.",
  "The court notes an unusual amount of smiling.",
  "Counsel appears deeply, hopelessly fond.",
  "Evidence strongly favors saying yes.",
];

const PHOTO_CAPTIONS = [
  "My favorite view",
  "Completely certain",
  "In the quiet",
  "Endless talking",

  "The first secret",
  "Counting the days",
  "Miles apart",
  "Almost there",
  "The final exhibit",
];

const PHOTO_TILTS = [-5, 3, -2, 4, -3, 5, -4, 2, -1];

const INSTAX_IMAGES = PHOTO_CAPTIONS.map((caption, index) => ({
  url: `/proposal/proposal-${index + 1}.png`,
  publicId: `proposal-${index + 1}`,
  caption,
}));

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
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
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

function InstaxPhoto({ image, index, onOpen }) {
  const row = Math.floor(index / 3);
  const position = index % 3;
  const baseTilt = PHOTO_TILTS[index];

  return (
    <motion.button
      type="button"
      onClick={() => onOpen(index)}
      className="group relative mx-auto block w-[30%] min-w-[96px] max-w-[154px] origin-top rounded-[4px] bg-[#edd0e8] p-[7px] pb-10 text-left shadow-[0_18px_30px_rgba(0,0,0,0.32)] ring-1 ring-black/10"
      initial={{ opacity: 0, y: -24, rotate: baseTilt }}
      animate={{
        opacity: 1,
        y: 0,
        rotate: [baseTilt, baseTilt + (position - 1) * 1.5, baseTilt],
      }}
      whileHover={{
        y: -8,
        rotate: baseTilt * 0.45,
        scale: 1.035,
        zIndex: 20,
      }}
      whileTap={{ scale: 0.98 }}
      transition={{
        opacity: { duration: 0.45, delay: 0.12 + index * 0.04 },
        y: { duration: 0.45, delay: 0.12 + index * 0.04 },
        rotate: {
          duration: 4.8 + position * 0.7,
          delay: row * 0.35,
          repeat: Infinity,
          ease: "easeInOut",
        },
      }}
      style={{ transformOrigin: "50% -26px" }}
      aria-label={`Open screenshot ${index + 1}`}
    >
      <span className="absolute left-1/2 top-[-24px] h-7 w-px -translate-x-1/2 bg-[#d7bc7a]/70 shadow-[0_0_8px_rgba(215,188,122,0.35)]" />
      <span className="absolute left-1/2 top-[-8px] z-10 h-5 w-9 -translate-x-1/2 rounded-[3px] border border-[#987534]/30 bg-[#d8a84f] shadow-sm">
        <span className="absolute left-1/2 top-1/2 h-px w-7 -translate-x-1/2 -translate-y-1/2 bg-[#5f441a]/20" />
      </span>

      <span className="pointer-events-none absolute inset-0 rounded-[4px] bg-[linear-gradient(135deg,rgba(255,255,255,0.55),transparent_34%,rgba(120,80,28,0.08)_100%)]" />

      <span className="relative block aspect-video overflow-hidden rounded-[2px] border border-black/10 bg-[#17140f]">
        <img
          src={image.url}
          alt={`${image.caption} screenshot`}
          className="h-full w-full object-contain"
        />
      </span>

      <span className="relative mt-3 block text-center font-mono text-[8px] uppercase tracking-[0.18em] text-navy-800/80 sm:text-[9px]">
        {image.caption}
      </span>
      {/* <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-navy-950 text-gold-400 opacity-0 shadow-md transition-opacity group-hover:opacity-100">
        <ImagePlus className="h-3.5 w-3.5" />
      </span> */}
    </motion.button>
  );
}

function InstaxString({ row, photos, onOpen }) {
  return (
    <div className="relative min-h-[188px] sm:min-h-[222px]">
      <svg
        className="absolute left-0 top-0 h-16 w-full overflow-visible"
        viewBox="0 0 420 64"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <motion.path
          d={`M 4 ${16 + row * 4} C 110 ${40 + row * 3}, 270 ${40 - row * 2}, 416 ${
            16 + row * 5
          }`}
          fill="none"
          stroke="rgba(212,175,55,0.72)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.9, delay: row * 0.14 }}
        />
      </svg>

      <div className="relative z-10 flex items-start justify-between gap-2 px-1 pt-7 sm:gap-4 sm:px-3">
        {photos.map((image) => (
          <InstaxPhoto
            key={image.publicId}
            image={image}
            index={image.index}
            onOpen={onOpen}
          />
        ))}
      </div>
    </div>
  );
}

function InstaxGallery({ onOpen }) {
  const rows = [0, 1, 2].map((row) =>
    [0, 1, 2].map((position) => {
      const index = row * 3 + position;
      return { ...INSTAX_IMAGES[index], index };
    }),
  );

  return (
    <motion.aside
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.1 }}
      className="relative mx-auto w-full max-w-3xl"
    >
      <div className="relative overflow-hidden rounded-lg border border-gold-400/20 bg-navy-900/72 px-3 py-5 shadow-2xl shadow-black/25 sm:px-5 sm:py-7">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(201,168,76,0.10),_transparent_56%)]" />
        <div className="relative mb-4 flex items-center justify-between gap-4 border-b border-gold-400/10 pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold-400/60">
              Proposed evidence
            </p>
            {/* <p className="font-display text-2xl font-bold text-cream">
              Nine frames, one question
            </p> */}
          </div>
          {/* <span className="hidden items-center gap-2 rounded-full border border-gold-400/20 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-cream/45 sm:flex">
            <ImagePlus className="h-3.5 w-3.5" /> 
            Memory docket
          </span> */}
        </div>

        <div className="relative">
          {rows.map((photos, row) => (
            <InstaxString key={row} row={row} photos={photos} onOpen={onOpen} />
          ))}
        </div>

        <div className="relative mt-1 rounded-lg border border-gold-400/10 bg-navy-950/58 p-4 text-center">
          <p className="font-display text-2xl font-bold text-gold-400">
            Will you be my girlfriend?
          </p>
        </div>
      </div>
    </motion.aside>
  );
}

export default function ProposalPage() {
  const [activeExhibit, setActiveExhibit] = useState(0);
  const [opened, setOpened] = useState([0]);
  const [activeLightboxIndex, setActiveLightboxIndex] = useState(null);
  const [accepted, setAccepted] = useState(false);
  const [noteIndex, setNoteIndex] = useState(0);
  const [noPos, setNoPos] = useState({ x: 0, y: 0, rotate: 0 });
  const [times, setTimes] = useState({ italy: "", philippines: "" });

  const unlocked = opened.length === EXHIBITS.length;
  const ActiveIcon = EXHIBITS[activeExhibit].icon;

  const openExhibit = (index) => {
    setActiveExhibit(index);
    setOpened((current) => (current.includes(index) ? current : [...current, index]));
    setNoteIndex((current) => (current + 1) % LOVE_NOTES.length);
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

  useEffect(() => {
    const updateTimes = () => {
      const now = new Date();
      setTimes({
        italy: now.toLocaleTimeString("en-US", {
          timeZone: "Europe/Rome",
          hour: "2-digit",
          minute: "2-digit",
        }),
        philippines: now.toLocaleTimeString("en-US", {
          timeZone: "Asia/Manila",
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
    };
    updateTimes();
    const interval = setInterval(updateTimes, 60000);
    return () => clearInterval(interval);
  }, []);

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
            <div className="flex gap-6 font-mono text-xs tracking-wider text-gold-400/60">
              <div>
                🇮🇹 Florence: <span className="text-cream font-bold">{times.italy}</span>
              </div>
              <div>
                🇵🇭 Zamboanga:{" "}
                <span className="text-cream font-bold">{times.philippines}</span>
              </div>
            </div>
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
                I have prepared my brief, reviewed all the evidence of the past two
                months, and reached the only conclusion that matters: My heart is entirely
                yours.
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

          <InstaxGallery onOpen={setActiveLightboxIndex} />
        </section>

        <section className="mx-auto w-full max-w-[1700px] rounded-lg border border-gold-400/20 bg-navy-900/78 p-5 md:p-8">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/10">
                  <Heart className="h-5 w-5 text-gold-400" fill="currentColor" />
                </span>
                <div>
                  <p className="font-mono text-[11px] py-1 uppercase tracking-[0.22em] text-gold-400/60">
                    Terms of affection
                  </p>
                  <h2 className="font-display text-3xl font-bold text-cream">
                    My promises
                  </h2>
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
                  <motion.div key="accepted" className="max-w-xl text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold-400/10 border border-gold-400/30">
                      <Heart className="h-8 w-8 text-gold-400" fill="currentColor" />
                    </div>
                    <h2 className="font-display text-4xl font-black text-gold-400">
                      Motion Granted.
                    </h2>
                    <p className="mt-2 text-cream/70 font-serif italic">
                      This ruling is final and immediately effective.
                    </p>

                    {/* Upcoming Court Calendar (Your Real World Timeline) */}
                    <div className="mt-8 border-t border-gold-400/20 pt-6 text-left space-y-4 max-w-md mx-auto">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-gold-400/60 text-center mb-4">
                        Upcoming Court Calendar
                      </p>

                      <div className="relative pl-6 border-l border-gold-400/20 space-y-6">
                        <div className="relative">
                          <span className="absolute -left-[29px] top-1 bg-gold-400 h-3 w-3 rounded-full ring-4 ring-navy-950" />
                          <p className="font-mono text-xs text-gold-400/80">MAY 2026</p>
                          <p className="text-cream font-bold">
                            Removing the Quotation Marks
                          </p>
                          <p className="text-sm text-cream/60">
                            No more looming labels. Officially together.
                          </p>
                        </div>

                        <div className="relative">
                          <span className="absolute -left-[29px] top-1 bg-navy-800 h-3 w-3 rounded-full ring-4 ring-navy-950 border border-gold-400/40" />
                          <p className="font-mono text-xs text-gold-400/50">
                            AUGUST 2026
                          </p>
                          <p className="text-cream font-bold">
                            The First Physical Meeting
                          </p>
                          <p className="text-sm text-cream/60">
                            Closing the thousands of miles between Italy and the
                            Philippines.
                          </p>
                        </div>
                      </div>
                    </div>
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
                      <span className="block">So, future atty</span>
                      <span> Lea Charlotte Garcia...</span>
                      <span className="block text-gold-400">
                        will you be my girlfriend?
                      </span>
                    </h2>
                    <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-cream/62">
                      {unlocked
                        ? "All exhibits have been reviewed. The record is ready."
                        : "Review all three exhibits first."}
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

      {activeLightboxIndex !== null && (
        <ImageLightbox
          images={INSTAX_IMAGES}
          currentIndex={activeLightboxIndex}
          onClose={() => setActiveLightboxIndex(null)}
          onNavigate={setActiveLightboxIndex}
        />
      )}
    </div>
  );
}
