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
    return { text: "Final push. Trust the work you have done.", color: "text-red-400" };
  if (days <= 30)
    return { text: "One month out. Every hour counts now.", color: "text-orange-400" };
  if (days <= 90)
    return { text: "Three months. Momentum is everything.", color: "text-gold-400" };
  return { text: "Plenty of runway. Build the habit now.", color: "text-emerald-400" };
};

const TODAY_STR = new Date().toISOString().split("T")[0];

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

  return (
    <PageWrapper>
      <SectionHeader
        icon={CalendarDays}
        title="Bar Exam Countdown"
        sub="Track the days, master the subjects, own the outcome"
      />

      {/* ── Date picker ── */}
      <motion.div
        // Added 'relative' and ensured 'z-40' (or higher than the countdown below)
        className="relative z-40 mt-10 p-6 rounded-2xl border border-gold-400/20 glass-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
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

      {/* ── Countdown display ── */}
      <AnimatePresence>
        {daysLeft !== null && (
          <motion.div
            key="countdown"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.05 }}
            className="mt-5 p-8 rounded-2xl border border-gold-400/30 glass-card text-center"
          >
            {daysLeft > 0 ? (
              <>
                <motion.p
                  key={daysLeft}
                  className="font-display text-8xl md:text-9xl font-bold text-gold-400 leading-none"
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
                    <div
                      key={label}
                      className="p-4 rounded-xl glass-card border border-white/5"
                    >
                      <p className="font-mono text-xl font-bold text-cream">{value}</p>
                      <p className="text-xs text-cream/30 mt-1">{label}</p>
                    </div>
                  ))}
                </div>

                <p className="text-cream/20 text-xs font-mono mt-3">
                  * sessions estimated at your daily goal of {studyGoal}h
                </p>
              </>
            ) : daysLeft === 0 ? (
              <div className="py-4">
                <Flame className="w-16 h-16 text-gold-400 mx-auto mb-5" />
                <p className="font-display text-4xl text-gold-400 font-bold">
                  Today is the day.
                </p>
                <p className="text-cream/55 font-serif italic mt-3 text-lg">
                  You have prepared for this. Trust the work.
                </p>
              </div>
            ) : (
              <div className="py-4">
                <Trophy className="w-16 h-16 text-gold-400 mx-auto mb-5" />
                <p className="font-display text-4xl text-gold-400 font-bold">
                  Exam complete.
                </p>
                <p className="text-cream/55 font-serif italic mt-3 text-lg">
                  Whatever the result — you showed up. That matters enormously.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Daily study tracker ── */}
      <motion.div
        className="mt-5 p-6 rounded-2xl border border-gold-400/20 glass-card"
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
            <span className="text-cream/35 text-sm font-mono">Goal:</span>
            <input
              type="number"
              min={1}
              max={16}
              value={studyGoal}
              onChange={(e) => setStudyGoal(Number(e.target.value))}
              className="w-14 glass-card border border-gold-400/20 rounded-lg px-2 py-1.5 text-cream text-sm font-mono text-center focus:outline-none focus:border-gold-400/50"
            />
            <span className="text-cream/35 text-sm font-mono">hrs</span>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap mb-5">
          {[0.5, 1, 1.5, 2, 3, 4, 5, 6, 8].map((h) => (
            <button
              key={h}
              onClick={() => addHours(h)}
              className="px-3.5 py-2 text-sm font-mono rounded-lg border border-gold-400/20 text-cream/45 hover:text-gold-400 hover:border-gold-400/50 transition-colors"
            >
              +{h}h
            </button>
          ))}
          <button
            onClick={() => setStudyHoursToday(0)}
            className="px-3.5 py-2 text-sm font-mono rounded-lg border border-white/10 text-cream/25 hover:text-red-400 hover:border-red-400/30 transition-colors"
          >
            reset
          </button>
        </div>

        <div className="flex items-center justify-between mb-2.5">
          <span className="text-cream/35 text-sm font-mono">
            {studyHoursToday}h logged today
          </span>
          <span
            className={`text-sm font-mono ${studyPct >= 100 ? "text-emerald-400" : "text-gold-400"}`}
          >
            {studyPct >= 100 ? "Goal reached!" : `${studyPct}% of daily goal`}
          </span>
        </div>
        <div
          className="h-2 rounded-full overflow-hidden"
          style={{ background: "rgba(22,32,53,0.8)" }}
        >
          <motion.div
            className={`h-full rounded-full ${studyPct >= 100 ? "bg-emerald-400" : "bg-gold-400"}`}
            animate={{ width: `${Math.min(100, studyPct)}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </motion.div>

      {/* ── Subject tracker ── */}
      <motion.div
        className="mt-5 p-6 rounded-2xl border border-gold-400/20 glass-card"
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

        <div
          className="h-1.5 rounded-full overflow-hidden mb-6"
          style={{ background: "rgba(22,32,53,0.8)" }}
        >
          <motion.div
            className="h-full rounded-full bg-gold-400"
            animate={{ width: `${subjectPct}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {STUDY_SUBJECTS.map((subject) => {
            const checked = checkedSubjects.includes(subject);
            return (
              <button
                key={subject}
                onClick={() => toggleSubject(subject)}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border text-left transition-all ${
                  checked
                    ? "border-gold-400/40 bg-gold-400/10 text-gold-400"
                    : "border-white/10 glass-card text-cream/50 hover:border-gold-400/20 hover:text-cream/80"
                }`}
              >
                {checked ? (
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 flex-shrink-0 text-cream/20" />
                )}
                <span className="font-serif text-base">{subject}</span>
              </button>
            );
          })}
        </div>

        {checkedSubjects.length === STUDY_SUBJECTS.length && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 p-5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 text-center"
          >
            <p className="text-emerald-400 font-serif italic text-base">
              Full coverage achieved. The bar does not stand a chance.
            </p>
          </motion.div>
        )}
      </motion.div>
    </PageWrapper>
  );
}
