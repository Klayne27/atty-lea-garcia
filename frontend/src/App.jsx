import { useEffect, useRef, useState } from "react";
import { motion, useScroll, AnimatePresence, useTransform } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Scale,
  Gavel,
  Coffee,
  BookOpen,
  Star,
  Trophy,
  Heart,
  ChevronRight,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Volume2,
  Play,
  Square,
  ChevronLeft,
  BarChart3,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  useDocket,
  useAddDocketItem,
  useToggleDocketItem,
  useDeleteDocketItem,
  useStats,
  useUpdateCoffeeCredits,
  useGrantForgiveness,
  useLogInteraction,
  useAdminSummary,
} from "../hooks/useApi";
import { useCoffeeStore, useFlashcardStore, useUIStore } from "../store/store";

// ─── Data ─────────────────────────────────────────────────────────────────────
const FLASHCARDS = [
  {
    latin: "Res Ipsa Loquitur",
    english:
      "I messed up and the proof is everywhere. No further argument needed, Your Honor.",
  },
  {
    latin: "Habeas Corpus",
    english: "You can't just keep me here. I have rights. Also, where are my snacks?",
  },
  {
    latin: "Pro Bono Publico",
    english: "I'm doing this for free. You're welcome. Please remember this forever.",
  },
  {
    latin: "Mens Rea",
    english:
      "Did I mean to do it? Allegedly. The prosecution has a strong circumstantial case.",
  },
  {
    latin: "Amicus Curiae",
    english:
      "Friend of the court. The cool kid who shows up to help when things get spicy.",
  },
  {
    latin: "In Loco Parentis",
    english: "I'm basically your mom right now and you WILL eat your vegetables.",
  },
  {
    latin: "Caveat Emptor",
    english:
      "Buyer beware. Translation: read the terms & conditions for ONCE in your life.",
  },
  {
    latin: "Nolo Contendere",
    english: "I'm not saying I did it. I'm also not saying I didn't. We move.",
  },
];

const QUOTES = [
  "The law is reason, free from passion. You? Passionate AND reasonable. Dangerous combo. ⚖️",
  "Justice is blind. But she'd definitely notice how hard you've worked. 👁️",
  "Per Ardua Ad Astra — Through struggle to the stars. You're almost there. ✨",
  "They said the bar was hard. They didn't say YOU were harder. 💪",
  "Somewhere, a future client is waiting for the attorney only you can be. 🌟",
  "The courtroom hasn't seen anything yet. Neither has the world. 🔥",
];

const OBJECTIONS = [
  { label: "OBJECTION!", color: "from-red-700 to-red-900", sound: "objection" },
  { label: "SUSTAINED", color: "from-yellow-700 to-yellow-900", sound: "sustained" },
  { label: "OVERRULED", color: "from-blue-800 to-blue-950", sound: "overruled" },
  { label: "ORDER!", color: "from-purple-800 to-purple-950", sound: "order" },
  { label: "HEARSAY!", color: "from-green-800 to-green-950", sound: "hearsay" },
  { label: "RELEVANCE?", color: "from-orange-700 to-orange-900", sound: "relevance" },
];

const MILESTONES = [
  { label: "Undergrad", sub: "The Origin Story", icon: "📚", done: true },
  { label: "Law School", sub: "The Grind Arc", icon: "⚖️", done: true },
  { label: "Grad Pics", sub: "The Glow-Up", icon: "🎓", done: true },
  { label: "Bar Exam", sub: "The Final Boss", icon: "🏆", done: false },
  { label: "Attorney", sub: "Esquire Era", icon: "👩‍⚖️", done: false },
];

// ─── Utils ────────────────────────────────────────────────────────────────────
const formatTime = (s) => {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

const fireConfetti = () => {
  const colors = ["#C9A84C", "#1B2A4A", "#F5F0E8", "#D4AF37"];
  confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors });
  setTimeout(
    () =>
      confetti({ particleCount: 80, spread: 120, origin: { y: 0.4 }, colors, angle: 60 }),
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
};

// ─── Components ───────────────────────────────────────────────────────────────

function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-navy-950 px-6">
      {/* Background texture */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#1e3a5f_0%,_#0a1628_70%)]" />
      <div className="absolute inset-0 opacity-5 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNjOWE4NGMiPjxjaXJjbGUgY3g9IjIwIiBjeT0iMjAiIHI9IjEiLz48L2c+PC9nPjwvc3ZnPg==')]" />

      <motion.div
        className="relative z-10 text-center max-w-3xl"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      >
        {/* Gold ornament */}
        <motion.div
          className="flex items-center justify-center gap-4 mb-8"
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
        >
          <div className="h-px w-24 bg-gradient-to-r from-transparent to-gold-400" />
          <Scale className="text-gold-400 w-6 h-6" />
          <div className="h-px w-24 bg-gradient-to-l from-transparent to-gold-400" />
        </motion.div>

        {/* Photo placeholder */}
        <motion.div
          className="mx-auto mb-10 relative w-52 h-52 rounded-full"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          whileHover="hover"
        >
          <motion.div
            className="w-full h-full rounded-full border-4 border-gold-400 overflow-hidden relative"
            variants={{
              hover: {
                borderColor: "#D4AF37",
                boxShadow: "0 0 40px rgba(201,168,76,0.4)",
              },
            }}
          >
            {/* Grayscale to color transition on hover */}
            <motion.div
              className="w-full h-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center"
              variants={{
                hover: { filter: "grayscale(0%)" },
              }}
              initial={{ filter: "grayscale(100%)" }}
              transition={{ duration: 0.5 }}
            >
              <div className="text-center text-white">
                <div className="text-6xl mb-2">👩‍⚖️</div>
                <p className="text-xs opacity-70 font-mono">[ Your Photo Here ]</p>
              </div>
            </motion.div>
          </motion.div>
          {/* Decorative ring */}
          <div className="absolute -inset-2 rounded-full border border-gold-400/30" />
          <div className="absolute -inset-4 rounded-full border border-gold-400/10" />
        </motion.div>

        {/* Title */}
        <motion.p
          className="text-gold-400 font-serif tracking-[0.3em] text-sm uppercase mb-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          In Honor of
        </motion.p>

        <motion.h1
          className="font-display text-5xl md:text-7xl text-cream font-bold leading-tight mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, duration: 0.8 }}
        >
          Future Attorney
          <span className="block text-gold-400">[Your Name]</span>
        </motion.h1>

        <motion.div
          className="flex items-center justify-center gap-4 mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
        >
          <div className="h-px w-12 bg-gold-400/50" />
          <p className="text-cream/60 font-serif italic text-lg">
            Esquire-in-Waiting · Future Terror of Courtrooms
          </p>
          <div className="h-px w-12 bg-gold-400/50" />
        </motion.div>

        <motion.div
          className="mt-10 flex justify-center gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5 }}
        >
          {["⚖️", "📚", "☕", "🏆", "✨"].map((e, i) => (
            <motion.span
              key={i}
              className="text-2xl"
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 2,
                delay: i * 0.2,
                repeat: Infinity,
                repeatDelay: 3,
              }}
            >
              {e}
            </motion.span>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}

function DocketSection() {
  const { data: docket, isLoading } = useDocket();
  const addItem = useAddDocketItem();
  const toggleItem = useToggleDocketItem();
  const deleteItem = useDeleteDocketItem();
  const logInteraction = useLogInteraction();
  const [newTitle, setNewTitle] = useState("");

  const priorityColors = {
    URGENT: "text-red-400 border-red-400/30 bg-red-400/10",
    HIGH: "text-orange-400 border-orange-400/30 bg-orange-400/10",
    MEDIUM: "text-gold-400 border-gold-400/30 bg-gold-400/10",
    LOW: "text-blue-400 border-blue-400/30 bg-blue-400/10",
  };

  const handleToggle = (item) => {
    toggleItem.mutate(item.id);
    if (!item.completed) {
      logInteraction.mutate({
        type: "DOCKET_ITEM_COMPLETED",
        metadata: { title: item.title },
      });
    }
  };

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addItem.mutate({ title: newTitle, priority: "MEDIUM" });
    setNewTitle("");
  };

  return (
    <section className="py-24 px-6 bg-navy-900 relative">
      <div className="max-w-3xl mx-auto">
        <SectionHeader
          icon={<Gavel />}
          title="The Docket"
          sub="Active Cases & Unresolved Business"
        />

        <div className="mt-10 space-y-3">
          {isLoading ? (
            <div className="text-cream/50 text-center py-10 font-serif italic">
              Retrieving case files from the archive...
            </div>
          ) : (
            <AnimatePresence>
              {docket?.map((item, i) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: i * 0.05 }}
                  className={`flex items-center gap-4 p-4 rounded-lg border transition-all ${
                    item.completed
                      ? "border-white/10 bg-white/5 opacity-50"
                      : "border-gold-400/20 bg-navy-800/80 hover:border-gold-400/40"
                  }`}
                >
                  <button onClick={() => handleToggle(item)} className="flex-shrink-0">
                    {item.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-gold-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-cream/40 hover:text-gold-400 transition-colors" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-serif text-sm ${item.completed ? "line-through text-cream/40" : "text-cream"}`}
                    >
                      {item.title}
                    </p>
                    {item.caseNumber && (
                      <p className="text-xs text-cream/30 font-mono mt-0.5">
                        {item.caseNumber}
                      </p>
                    )}
                  </div>

                  {item.priority && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded border font-mono ${priorityColors[item.priority]}`}
                    >
                      {item.priority}
                    </span>
                  )}

                  <button
                    onClick={() => deleteItem.mutate(item.id)}
                    className="flex-shrink-0 text-cream/20 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Add new item */}
        <motion.div
          className="mt-6 flex gap-3"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="File a new motion..."
            className="flex-1 bg-navy-800 border border-gold-400/20 rounded-lg px-4 py-3 text-cream text-sm placeholder-cream/30 focus:outline-none focus:border-gold-400/60 font-serif"
          />
          <button
            onClick={handleAdd}
            disabled={addItem.isPending}
            className="px-4 py-3 bg-gold-400 text-navy-950 rounded-lg font-bold hover:bg-gold-300 transition-colors flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            File
          </button>
        </motion.div>
      </div>
    </section>
  );
}

function CoffeeTrackerSection() {
  const {
    isRunning,
    elapsedSeconds,
    totalCreditsEarned,
    startTimer,
    stopTimer,
    setTotalCredits,
  } = useCoffeeStore();
  const updateCredits = useUpdateCoffeeCredits();
  const logInteraction = useLogInteraction();
  const { data: stats } = useStats();

  useEffect(() => {
    if (stats?.coffeeCredits !== undefined) {
      setTotalCredits(stats.coffeeCredits);
    }
  }, [stats?.coffeeCredits]);

  const handleStop = async () => {
    const newCredits = stopTimer();
    const total = totalCreditsEarned + newCredits;
    await updateCredits.mutateAsync(total);
    logInteraction.mutate({
      type: "COFFEE_TIMER_STOPPED",
      metadata: { creditsEarned: newCredits, totalCredits: total },
    });
  };

  const handleStart = () => {
    startTimer();
    logInteraction.mutate({ type: "COFFEE_TIMER_STARTED" });
  };

  const creditsForCurrentSession = Math.floor(elapsedSeconds / 300);

  return (
    <section className="py-24 px-6 bg-navy-950">
      <div className="max-w-2xl mx-auto text-center">
        <SectionHeader
          icon={<Coffee />}
          title="Billable Hours Coffee Tracker"
          sub="Because surviving law school requires caffeine compensation"
        />

        {/* Timer display */}
        <motion.div
          className="mt-12 relative"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex flex-col items-center justify-center w-64 h-64 rounded-full border-4 border-gold-400/40 bg-navy-900 relative">
            <div className="absolute inset-2 rounded-full border border-gold-400/20" />

            <motion.div
              className="font-mono text-5xl font-bold text-gold-400"
              animate={
                isRunning
                  ? {
                      textShadow: [
                        "0 0 10px #C9A84C",
                        "0 0 30px #C9A84C",
                        "0 0 10px #C9A84C",
                      ],
                    }
                  : {}
              }
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              {formatTime(elapsedSeconds)}
            </motion.div>
            <p className="text-cream/50 text-xs mt-2 font-mono">
              +{creditsForCurrentSession} credits this session
            </p>
            {isRunning && (
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-gold-400"
                animate={{ scale: [1, 1.05, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}
          </div>
        </motion.div>

        {/* Controls */}
        <div className="mt-8 flex justify-center gap-4">
          {!isRunning ? (
            <motion.button
              onClick={handleStart}
              className="flex items-center gap-2 px-8 py-4 bg-gold-400 text-navy-950 rounded-lg font-bold hover:bg-gold-300 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Play className="w-5 h-5" /> Start Billing
            </motion.button>
          ) : (
            <motion.button
              onClick={handleStop}
              className="flex items-center gap-2 px-8 py-4 bg-red-600 text-white rounded-lg font-bold hover:bg-red-500 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Square className="w-5 h-5" /> Recess
            </motion.button>
          )}
        </div>

        {/* Credits earned */}
        <motion.div
          className="mt-10 p-6 rounded-xl border border-gold-400/20 bg-navy-900/60 backdrop-blur"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="text-cream/50 font-serif text-sm mb-2">
            Total Coffee Credits Earned
          </p>
          <motion.p
            className="text-gold-400 font-display text-5xl font-bold"
            key={totalCreditsEarned}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
          >
            {totalCreditsEarned}
          </motion.p>
          <p className="text-cream/30 text-xs mt-2">
            1 credit = 5 minutes of legally billable suffering
          </p>
          <p className="text-gold-400/60 text-sm mt-3 font-serif italic">
            {totalCreditsEarned === 0 &&
              "Start the timer. The coffee won't pay for itself."}
            {totalCreditsEarned > 0 &&
              totalCreditsEarned < 10 &&
              "Just getting warmed up, Counselor."}
            {totalCreditsEarned >= 10 &&
              totalCreditsEarned < 50 &&
              "The firm is impressed. Coffee incoming."}
            {totalCreditsEarned >= 50 && "Senior Partner energy. Respect."}
          </p>
        </motion.div>
      </div>
    </section>
  );
}

function FlashcardsSection() {
  const { currentIndex, flippedCards, nextCard, prevCard, flipCard } =
    useFlashcardStore();
  const logInteraction = useLogInteraction();
  const [flipped, setFlipped] = useState(false);

  const handleFlip = () => {
    setFlipped(!flipped);
    logInteraction.mutate({
      type: "FLASHCARD_FLIPPED",
      metadata: { card: FLASHCARDS[currentIndex].latin },
    });
  };

  const handleNext = () => {
    setFlipped(false);
    setTimeout(() => nextCard(FLASHCARDS.length), 150);
  };

  const handlePrev = () => {
    setFlipped(false);
    setTimeout(() => prevCard(FLASHCARDS.length), 150);
  };

  const card = FLASHCARDS[currentIndex];

  return (
    <section className="py-24 px-6 bg-navy-900">
      <div className="max-w-2xl mx-auto">
        <SectionHeader
          icon={<BookOpen />}
          title="Latin for Life"
          sub="Ancient wisdom, freshly translated for the modern attorney"
        />

        <div className="mt-12 flex flex-col items-center">
          {/* 3D Flip Card */}
          <div
            className="w-full max-w-md h-64 cursor-pointer perspective-1000"
            onClick={handleFlip}
          >
            <motion.div
              className="relative w-full h-full"
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Front */}
              <div
                className="absolute inset-0 rounded-2xl border-2 border-gold-400/40 bg-gradient-to-br from-navy-800 to-navy-950 flex flex-col items-center justify-center p-8 backface-hidden"
                style={{ backfaceVisibility: "hidden" }}
              >
                <p className="text-gold-400/50 font-mono text-xs tracking-widest uppercase mb-4">
                  Card {currentIndex + 1} of {FLASHCARDS.length} · Tap to Translate
                </p>
                <p className="font-display text-3xl text-cream text-center font-bold">
                  {card.latin}
                </p>
                <Scale className="w-6 h-6 text-gold-400/30 mt-6" />
              </div>

              {/* Back */}
              <div
                className="absolute inset-0 rounded-2xl border-2 border-gold-400 bg-gradient-to-br from-gold-400/20 to-navy-800 flex flex-col items-center justify-center p-8 backface-hidden"
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
              >
                <p className="text-gold-400/70 font-mono text-xs tracking-widest uppercase mb-4">
                  Modern Translation:
                </p>
                <p className="font-serif text-xl text-cream text-center italic leading-relaxed">
                  {card.english}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-6 mt-8">
            <button
              onClick={handlePrev}
              className="p-3 rounded-full border border-gold-400/30 text-gold-400 hover:bg-gold-400/10 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex gap-2">
              {FLASHCARDS.map((_, i) => (
                <div
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full transition-colors ${i === currentIndex ? "bg-gold-400" : "bg-cream/20"}`}
                />
              ))}
            </div>
            <button
              onClick={handleNext}
              className="p-3 rounded-full border border-gold-400/30 text-gold-400 hover:bg-gold-400/10 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// 1. Create a sub-component for each quote row
function VisionQuote({ quote, index, scrollYProgress }) {
  // Now useTransform is at the top level of THIS component
  const x = useTransform(scrollYProgress, [0, 1], [index % 2 === 0 ? -100 : 100, 0]);

  const opacity = useTransform(scrollYProgress, [0.1 * index, 0.1 * index + 0.2], [0, 1]);

  return (
    <motion.div
      style={{ x, opacity }}
      className={`flex items-start gap-6 ${index % 2 === 0 ? "" : "flex-row-reverse text-right"}`}
    >
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center">
        <Star className="w-4 h-4 text-gold-400" />
      </div>
      <p className="font-serif text-lg text-cream/80 leading-relaxed italic flex-1">
        {quote}
      </p>
    </motion.div>
  );
}

// 2. Create a sub-component for the icons
function VisionIcon({ icon, index, scrollYProgress }) {
  const y = useTransform(scrollYProgress, [0, 1], [60 + index * 5, -10]);

  return (
    <motion.div style={{ y }} className="flex items-center justify-center text-4xl">
      {icon}
    </motion.div>
  );
}

// 3. Main Section
function VisionBoardSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  return (
    <section ref={ref} className="py-32 px-6 bg-navy-950 overflow-hidden">
      <div className="max-w-4xl mx-auto">
        <SectionHeader
          icon={<Star />}
          title="The Vision Board"
          sub="Everything you're becoming"
        />

        <div className="mt-16 space-y-12">
          {QUOTES.map((quote, i) => (
            <VisionQuote
              key={i}
              quote={quote}
              index={i}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>

        <div className="mt-20 grid grid-cols-5 gap-6">
          {["⚖️", "📜", "🏛️", "👩‍⚖️", "🔨", "📚", "🎓", "⚡", "💼", "🌟"].map((icon, i) => (
            <VisionIcon key={i} icon={icon} index={i} scrollYProgress={scrollYProgress} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ForgivenessSection() {
  const { forgivenessGranted, grantForgiveness } = useUIStore();
  const grantMutation = useGrantForgiveness();
  const logInteraction = useLogInteraction();
  const [denyPos, setDenyPos] = useState({ x: 0, y: 0 });

  const handleDenyHover = () => {
    const maxX = 200,
      maxY = 100;
    setDenyPos({
      x: (Math.random() - 0.5) * maxX * 2,
      y: (Math.random() - 0.5) * maxY * 2,
    });
    logInteraction.mutate({ type: "FORGIVENESS_DENIED_ATTEMPT" });
  };

  const handleGrant = async () => {
    await grantMutation.mutateAsync();
    grantForgiveness();
    fireConfetti();
  };

  return (
    <section className="py-24 px-6 bg-navy-900 relative">
      <div className="max-w-2xl mx-auto text-center">
        <SectionHeader
          icon={<Heart />}
          title="Motion to Forgive"
          sub="The People vs. My Past Self · Case No. SORRY-2024"
        />

        <motion.div
          className="mt-12 p-8 rounded-2xl border border-gold-400/20 bg-navy-800/60 backdrop-blur"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="font-serif text-cream/70 text-lg leading-relaxed italic mb-8">
            "Comes now the undersigned, humbly petitioning this court for a full and
            unconditional pardon for all prior offenses, including but not limited to:
            being annoying, that one time in March, and any unauthorized borrowing of
            snacks. The defense rests on the grounds of genuine affection."
          </p>

          <AnimatePresence>
            {forgivenessGranted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-6"
              >
                <div className="text-6xl mb-4">🎉</div>
                <p className="text-gold-400 font-display text-2xl font-bold">
                  MOTION GRANTED
                </p>
                <p className="text-cream/60 font-serif italic mt-2">
                  The court accepts this peace offering. Peace has been restored to the
                  realm.
                </p>
              </motion.div>
            ) : (
              <div className="flex items-center justify-center gap-16 relative h-20">
                {/* Grant button */}
                <motion.button
                  onClick={handleGrant}
                  className="px-8 py-4 bg-gold-400 text-navy-950 rounded-lg font-bold text-lg hover:bg-gold-300 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={grantMutation.isPending}
                >
                  ✅ GRANT
                </motion.button>

                {/* Deny button — runs away */}
                <motion.button
                  className="px-8 py-4 border border-red-500/40 text-red-400/60 rounded-lg font-bold text-lg cursor-not-allowed"
                  animate={{ x: denyPos.x, y: denyPos.y }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  onHoverStart={handleDenyHover}
                  onMouseEnter={handleDenyHover}
                >
                  ❌ DENY
                </motion.button>
              </div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

function ObjectionSection() {
  const logInteraction = useLogInteraction();
  const { incrementObjection } = useUIStore();
  const [lastClicked, setLastClicked] = useState(null);

  const handleObjection = (label, i) => {
    setLastClicked(i);
    incrementObjection();
    logInteraction.mutate({ type: "OBJECTION_CLICKED", metadata: { button: label } });
    setTimeout(() => setLastClicked(null), 600);
  };

  return (
    <section className="py-24 px-6 bg-navy-950">
      <div className="max-w-3xl mx-auto">
        <SectionHeader
          icon={<Volume2 />}
          title="Objection Soundboard"
          sub="For all your dramatic courtroom needs"
        />

        <div className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-4">
          {OBJECTIONS.map((obj, i) => (
            <motion.button
              key={i}
              onClick={() => handleObjection(obj.label, i)}
              className={`relative p-6 rounded-xl bg-gradient-to-br ${obj.color} border border-white/10 text-white font-display text-xl font-bold tracking-wider overflow-hidden`}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              animate={
                lastClicked === i ? { boxShadow: "0 0 40px rgba(201,168,76,0.6)" } : {}
              }
            >
              {lastClicked === i && (
                <motion.div
                  className="absolute inset-0 bg-gold-400/20"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                />
              )}
              <span className="relative z-10">{obj.label}</span>
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
            </motion.button>
          ))}
        </div>

        <p className="text-center text-cream/30 text-xs mt-6 font-mono italic">
          * Each click is logged for posterity. The court reporter never sleeps.
        </p>
      </div>
    </section>
  );
}

function ProgressSection() {
  return (
    <section className="py-24 px-6 bg-navy-900">
      <div className="max-w-3xl mx-auto">
        <SectionHeader
          icon={<Trophy />}
          title="The Timeline"
          sub="From student to Esquire — the origin story"
        />

        <div className="mt-16 relative">
          {/* Timeline line */}
          <div className="absolute top-10 left-0 right-0 h-0.5 bg-gold-400/20" />
          <motion.div
            className="absolute top-10 left-0 h-0.5 bg-gold-400"
            initial={{ width: "0%" }}
            whileInView={{ width: "60%" }}
            transition={{ duration: 1.5, ease: "easeInOut", delay: 0.3 }}
            viewport={{ once: true }}
          />

          <div className="relative flex justify-between">
            {MILESTONES.map((m, i) => (
              <motion.div
                key={i}
                className="flex flex-col items-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.15 }}
                viewport={{ once: true }}
              >
                {/* Node */}
                <div
                  className={`w-20 h-20 rounded-full border-2 flex flex-col items-center justify-center mb-4 text-3xl transition-all ${
                    m.done
                      ? "border-gold-400 bg-gold-400/20 shadow-[0_0_20px_rgba(201,168,76,0.3)]"
                      : "border-cream/20 bg-navy-800/60"
                  }`}
                >
                  {m.icon}
                </div>
                <p
                  className={`text-sm font-bold ${m.done ? "text-gold-400" : "text-cream/40"}`}
                >
                  {m.label}
                </p>
                <p
                  className={`text-xs mt-1 ${m.done ? "text-cream/60" : "text-cream/20"}`}
                >
                  {m.sub}
                </p>
                {m.done && (
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    transition={{ delay: 0.5 + i * 0.15, type: "spring" }}
                    viewport={{ once: true }}
                    className="mt-2 text-green-400"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function AdminView() {
  const { data: summary, isLoading, refetch } = useAdminSummary();
  const [show, setShow] = useState(false);

  if (!show) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setShow(true)}
          className="p-3 rounded-full bg-navy-800 border border-gold-400/30 text-gold-400/50 hover:text-gold-400 transition-colors"
          title="Dev View"
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed bottom-6 right-6 z-50 w-96 max-h-[80vh] overflow-y-auto bg-navy-950 border border-gold-400/30 rounded-xl shadow-2xl"
    >
      <div className="sticky top-0 bg-navy-950 p-4 border-b border-gold-400/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-gold-400" />
          <h3 className="text-gold-400 font-mono text-sm font-bold">
            DEV VIEW · ADMIN PANEL
          </h3>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => refetch()}
            className="text-cream/40 hover:text-cream text-xs font-mono"
          >
            REFRESH
          </button>
          <button
            onClick={() => setShow(false)}
            className="text-cream/40 hover:text-cream"
          >
            <EyeOff className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <p className="p-4 text-cream/50 font-mono text-xs">Loading case files...</p>
      ) : (
        <div className="p-4 space-y-4 font-mono text-xs">
          {/* Overview */}
          <div>
            <p className="text-gold-400 font-bold mb-2">OVERVIEW</p>
            <div className="space-y-1 text-cream/70">
              <p>
                Page Visits:{" "}
                <span className="text-gold-400">
                  {summary?.overview?.totalPageVisits}
                </span>
              </p>
              <p>
                Objection Clicks:{" "}
                <span className="text-red-400">
                  {summary?.overview?.totalObjectionClicks}
                </span>
              </p>
              <p>
                Coffee Credits:{" "}
                <span className="text-yellow-400">
                  {summary?.overview?.coffeeCredits}
                </span>
              </p>
              <p>
                Forgiveness:{" "}
                <span
                  className={
                    summary?.overview?.forgivenessStatus === "GRANTED"
                      ? "text-green-400"
                      : "text-orange-400"
                  }
                >
                  {summary?.overview?.forgivenessStatus}
                </span>
              </p>
              <p>
                Docket:{" "}
                <span className="text-blue-400">{summary?.overview?.docketProgress}</span>
              </p>
              <p>
                Last Visit:{" "}
                <span className="text-cream/40">
                  {summary?.overview?.lastVisit
                    ? new Date(summary.overview.lastVisit).toLocaleString()
                    : "N/A"}
                </span>
              </p>
            </div>
          </div>

          {/* Interaction breakdown */}
          <div>
            <p className="text-gold-400 font-bold mb-2">INTERACTION BREAKDOWN</p>
            <div className="space-y-1">
              {summary?.interactionBreakdown?.map((item, i) => (
                <div key={i} className="flex justify-between text-cream/60">
                  <span className="truncate">{item._id}</span>
                  <span className="text-gold-400 ml-2">{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent interactions */}
          <div>
            <p className="text-gold-400 font-bold mb-2">RECENT INTERACTIONS</p>
            <div className="space-y-1">
              {summary?.recentInteractions?.slice(0, 8).map((item, i) => (
                <div key={i} className="text-cream/50">
                  <span className="text-blue-400">{item.type}</span>
                  <span className="text-cream/30 ml-2">
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function Footer() {
  return (
    <footer className="bg-navy-950 border-t border-gold-400/10 py-12 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="h-px w-12 bg-gold-400/30" />
          <Scale className="w-5 h-5 text-gold-400/50" />
          <div className="h-px w-12 bg-gold-400/30" />
        </div>
        <p className="font-display text-gold-400/70 text-sm tracking-widest uppercase mb-3">
          Legal Disclaimer
        </p>
        <p className="text-cream/40 font-serif italic text-sm leading-relaxed max-w-xl mx-auto">
          This webpage constitutes a binding contract of friendship, executed in good
          faith and digital confetti. Any attempt to deny receipt of this celebration
          shall be met with vigorous objection. This agreement is enforceable in all
          jurisdictions where being adorable is recognized as valid consideration. Void
          where prohibited. <em>Res ipsa loquitur.</em>
        </p>
        <p className="text-cream/20 font-mono text-xs mt-6">
          © 2024 The Esquire Celebration Engine · All Rights Reserved · Admission to the
          Bar Pending
        </p>
      </div>
    </footer>
  );
}

function SectionHeader({ icon, title, sub }) {
  return (
    <motion.div
      className="text-center"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-gold-400/30 bg-gold-400/10 text-gold-400 mb-4">
        {icon}
      </div>
      <h2 className="font-display text-3xl md:text-4xl text-cream font-bold">{title}</h2>
      <p className="text-cream/50 font-serif italic mt-2">{sub}</p>
      <div className="flex items-center justify-center gap-3 mt-4">
        <div className="h-px w-16 bg-gold-400/20" />
        <div className="w-1 h-1 rounded-full bg-gold-400/40" />
        <div className="h-px w-16 bg-gold-400/20" />
      </div>
    </motion.div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const logInteraction = useLogInteraction();
  const { sessionId } = useUIStore();

  useEffect(() => {
    logInteraction.mutate({
      type: "PAGE_VISIT",
      metadata: { userAgent: navigator.userAgent },
    });
  }, []);

  return (
    <div className="min-h-screen bg-navy-950 font-sans">
      <nav className="fixed top-0 left-0 right-0 z-40 bg-navy-950/90 backdrop-blur-sm border-b border-gold-400/10">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-gold-400" />
            <span className="font-display text-cream text-sm font-bold tracking-widest uppercase">
              Esquire Engine
            </span>
          </div>
          <div className="hidden md:flex gap-6 text-xs font-mono text-cream/40">
            {["Docket", "Coffee", "Latin", "Vision", "Forgiveness", "Objection"].map(
              (s) => (
                <a
                  key={s}
                  href={`#${s.toLowerCase()}`}
                  className="hover:text-gold-400 transition-colors"
                >
                  {s}
                </a>
              ),
            )}
          </div>
        </div>
      </nav>

      <main className="pt-12">
        <HeroSection />
        <div id="docket">
          <DocketSection />
        </div>
        <div id="coffee">
          <CoffeeTrackerSection />
        </div>
        <div id="latin">
          <FlashcardsSection />
        </div>
        <div id="vision">
          <VisionBoardSection />
        </div>
        <div id="forgiveness">
          <ForgivenessSection />
        </div>
        <div id="objection">
          <ObjectionSection />
        </div>
        <ProgressSection />
      </main>

      <Footer />
      <AdminView />
    </div>
  );
}
