import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays,
  Timer,
  BookMarked,
  CheckCircle2,
  Circle,
  Flame,
  Trophy,
} from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import PageWrapper from "../components/PageWrapper";
import GoldDatePicker from "../components/GoldDatePicker";
import { STUDY_SUBJECTS, getDaysUntil } from "../utils/constants";

const URGENCY = (days) => {
  if (days <= 7)
    return {
      text: "Final push. Trust the work.",
      color: "text-red-400",
      glow: "rgba(248,113,113,0.14)",
    };
  if (days <= 30)
    return {
      text: "One month out. Every hour counts.",
      color: "text-orange-400",
      glow: "rgba(251,146,60,0.12)",
    };
  if (days <= 90)
    return {
      text: "Three months. Momentum is everything.",
      color: "text-gold-400",
      glow: "rgba(201,168,76,0.12)",
    };
  return {
    text: "Plenty of runway. Build the habit now.",
    color: "text-emerald-400",
    glow: "rgba(52,211,153,0.10)",
  };
};

const TODAY_STR = new Date().toISOString().split("T")[0];

const innerCard = {
  background: "rgba(6,14,26,0.6)",
  border: "1px solid rgba(201,168,76,0.1)",
};

export default function CountdownPage() {
  const [examDate, setExamDate] = useState(
    () => localStorage.getItem("barExamDate") || "",
  );
  const [checkedSubjects, setCheckedSubjects] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("studiedSubjects") || "[]");
    } catch {
      return [];
    }
  });
  const [studyGoal, setStudyGoal] = useState(() =>
    Number(localStorage.getItem("dailyStudyGoal") || 4),
  );
  const [studyHoursToday, setStudyHoursToday] = useState(() =>
    Number(localStorage.getItem("studyHoursToday") || 0),
  );

  useEffect(() => {
    examDate
      ? localStorage.setItem("barExamDate", examDate)
      : localStorage.removeItem("barExamDate");
  }, [examDate]);

  useEffect(() => {
    localStorage.setItem("studiedSubjects", JSON.stringify(checkedSubjects));
  }, [checkedSubjects]);
  useEffect(() => {
    localStorage.setItem("dailyStudyGoal", studyGoal);
  }, [studyGoal]);
  useEffect(() => {
    localStorage.setItem("studyHoursToday", studyHoursToday);
  }, [studyHoursToday]);

  const daysLeft = getDaysUntil(examDate);
  const subjectPct = Math.round((checkedSubjects.length / STUDY_SUBJECTS.length) * 100);
  const studyPct = Math.min(
    100,
    studyGoal > 0 ? Math.round((studyHoursToday / studyGoal) * 100) : 0,
  );
  const urgency = daysLeft !== null && daysLeft > 0 ? URGENCY(daysLeft) : null;

  const toggleSubject = (s) =>
    setCheckedSubjects((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    );
  const addHours = (h) => setStudyHoursToday((prev) => Number((prev + h).toFixed(1)));

  const cardStyle = (extra = {}) => ({
    background: "linear-gradient(135deg, rgba(15,32,64,0.9) 0%, rgba(6,14,26,0.95) 100%)",
    border: "1px solid rgba(201,168,76,0.18)",
    position: "relative",
    zIndex: 10,
    ...extra,
  });

  return (
    <PageWrapper
      background={
        <div className="absolute inset-0">
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(30,16,60,0.9) 0%, transparent 70%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse 50% 40% at 95% 100%, rgba(201,168,76,0.05) 0%, transparent 55%)",
            }}
          />
          <svg
            className="absolute top-8 right-8 opacity-[0.055]"
            width="180"
            height="180"
            viewBox="0 0 180 180"
          >
            <circle cx="90" cy="90" r="82" fill="none" stroke="#C9A84C" strokeWidth="1" />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * 2 * Math.PI - Math.PI / 2;
              return (
                <line
                  key={i}
                  x1={90 + 82 * Math.cos(a)}
                  y1={90 + 82 * Math.sin(a)}
                  x2={90 + 70 * Math.cos(a)}
                  y2={90 + 70 * Math.sin(a)}
                  stroke="#C9A84C"
                  strokeWidth={2}
                />
              );
            })}
          </svg>
        </div>
      }
    >
      <SectionHeader
        icon={CalendarDays}
        title="Bar Exam Countdown"
        sub="Track the days, master the subjects, own the outcome"
      />

      {/* Date Picker Card */}
      <motion.div
        className="mt-10 p-6 rounded-2xl overflow-hidden"
        style={cardStyle()}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-400/45 to-transparent" />
        <label className="block text-cream/45 text-sm font-mono uppercase tracking-wider mb-4">
          Exam Date
        </label>
        <GoldDatePicker
          value={examDate}
          onChange={setExamDate}
          placeholder="Choose your exam date"
          minDate={TODAY_STR}
        />
      </motion.div>

      {/* Countdown Display */}
      <AnimatePresence>
        {daysLeft !== null && (
          <motion.div
            key="countdown"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.05 }}
            className="mt-5 p-8 rounded-2xl relative overflow-hidden text-center"
            style={{
              background:
                "linear-gradient(160deg, rgba(30,16,60,0.85) 0%, rgba(6,14,26,0.95) 60%, rgba(15,32,64,0.8) 100%)",
              border: "1px solid rgba(201,168,76,0.28)",
              zIndex: 10,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: urgency
                  ? `radial-gradient(ellipse 60% 40% at 50% 0%, ${urgency.glow} 0%, transparent 70%)`
                  : "none",
              }}
            />
            {daysLeft > 0 ? (
              <div className="relative">
                <motion.p
                  key={daysLeft}
                  className="font-display font-bold text-gold-400 leading-none"
                  style={{
                    fontSize: "clamp(5rem, 20vw, 9rem)",
                    textShadow: "0 0 60px rgba(201,168,76,0.28)",
                  }}
                  initial={{ scale: 1.08 }}
                  animate={{ scale: 1 }}
                >
                  {daysLeft}
                </motion.p>
                <p className="text-cream/40 font-mono text-sm mt-3 tracking-widest uppercase">
                  days remaining
                </p>
                {urgency && (
                  <p className={`mt-4 font-serif italic text-lg ${urgency.color}`}>
                    {urgency.text}
                  </p>
                )}
                <div className="mt-8 grid grid-cols-3 gap-3">
                  {[
                    { label: "Weeks", value: Math.floor(daysLeft / 7) },
                    { label: "Hours", value: (daysLeft * 24).toLocaleString() },
                    {
                      label: "Potential sessions",
                      value: Math.floor(daysLeft * (studyGoal / 3)),
                    },
                  ].map(({ label, value }) => (
                    <div key={label} className="p-4 rounded-xl" style={innerCard}>
                      <p className="font-mono text-xl font-bold text-cream">{value}</p>
                      <p className="text-xs text-cream/30 mt-1">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-4 relative">
                {daysLeft === 0 ? (
                  <Flame className="w-16 h-16 text-gold-400 mx-auto mb-5" />
                ) : (
                  <Trophy className="w-16 h-16 text-gold-400 mx-auto mb-5" />
                )}
                <p className="font-display text-4xl text-gold-400 font-bold">
                  {daysLeft === 0 ? "Today is the day." : "Exam complete."}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Study Tracker Card */}
      <motion.div
        className="mt-5 p-6 rounded-2xl overflow-hidden"
        style={cardStyle()}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <Timer className="w-4 h-4 text-gold-400" />
            <span className="text-cream text-base font-semibold">Daily Study Hours</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={16}
              value={studyGoal}
              onChange={(e) => setStudyGoal(Number(e.target.value))}
              className="w-14 rounded-lg px-2 py-1.5 bg-navy-950/80 border border-gold-400/20 text-cream text-sm font-mono text-center focus:outline-none"
            />
            <span className="text-cream/35 text-sm font-mono">hrs</span>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap mb-5">
          {[0.5, 1, 1.5, 2, 3, 4, 5, 6, 8].map((h) => (
            <button
              key={h}
              onClick={() => addHours(h)}
              className="px-3.5 py-2 text-sm font-mono rounded-lg border border-gold-400/18 transition-all hover:border-gold-400/45 text-cream/45 hover:text-gold-400"
            >
              +{h}h
            </button>
          ))}
          <button
            onClick={() => setStudyHoursToday(0)}
            className="px-3.5 py-2 text-sm font-mono rounded-lg border border-white/10 text-cream/25 transition duration-200 hover:text-red-500 hover:border-red-500/50"
          >
            reset
          </button>
        </div>
        <div className="relative h-6 rounded-full bg-navy-950/80 overflow-hidden border border-gold-400/10">
          <motion.div
            className="h-full rounded-full"
            style={{
              background:
                studyPct >= 100
                  ? "linear-gradient(90deg,#34d399,#10b981)"
                  : "linear-gradient(90deg,#C9A84C,#D4AF37)",
            }}
            animate={{ width: `${Math.min(100, studyPct)}%` }}
          />

          {/* Centered Text Overlay */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-cream drop-shadow-md">
              {studyHoursToday} / {studyGoal} HOURS COMPLETED
            </span>
          </div>
        </div>
      </motion.div>

      {/* Subject Tracker Card */}
      <motion.div
        className="mt-5 p-6 rounded-2xl overflow-hidden"
        style={cardStyle()}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <BookMarked className="w-4 h-4 text-gold-400" />
            <span className="text-cream text-base font-semibold">Subject Coverage</span>
          </div>
          <span className="text-cream/35 text-sm font-mono">
            {checkedSubjects.length} / {STUDY_SUBJECTS.length}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {STUDY_SUBJECTS.map((subject) => {
            const checked = checkedSubjects.includes(subject);
            return (
              <button
                key={subject}
                onClick={() => toggleSubject(subject)}
                className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-left transition-all"
                style={{
                  background: checked ? "rgba(201,168,76,0.12)" : "rgba(6,14,26,0.5)",
                  border: `1px solid ${checked ? "rgba(201,168,76,0.4)" : "rgba(255,255,255,0.08)"}`,
                }}
              >
                {checked ? (
                  <CheckCircle2 className="w-4 h-4 text-gold-400" />
                ) : (
                  <Circle className="w-4 h-4 text-cream/20" />
                )}
                <span
                  className={`font-serif text-base ${checked ? "text-gold-400" : "text-cream/50"}`}
                >
                  {subject}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>
    </PageWrapper>
  );
}
