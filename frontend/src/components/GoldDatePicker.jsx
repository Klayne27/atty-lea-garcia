import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, CalendarDays, X } from "lucide-react";
import { createPortal } from "react-dom";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

// value: "YYYY-MM-DD" string or ""
// onChange: (value: "YYYY-MM-DD" | "") => void
export default function GoldDatePicker({
  value,
  onChange,
  placeholder = "Select a date",
  minDate,
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });
  const today = new Date();

  const parsed = value ? new Date(value + "T00:00:00") : null;

  const [viewYear, setViewYear] = useState(parsed?.getFullYear() ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed?.getMonth() ?? today.getMonth());
  const [mode, setMode] = useState("days"); // "days" | "months" | "years"

  const containerRef = useRef(null);
  const calendarRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      const isInsideTrigger =
        containerRef.current && containerRef.current.contains(e.target);

      const isInsideCalendar =
        calendarRef.current && calendarRef.current.contains(e.target);

      if (!isInsideTrigger && !isInsideCalendar) {
        setOpen(false);
        setMode("days");
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else setViewMonth((m) => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else setViewMonth((m) => m + 1);
  };

  const selectDay = (day) => {
    const mm = String(viewMonth + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    onChange(`${viewYear}-${mm}-${dd}`);
    setOpen(false);
    setMode("days");
  };

  const clear = (e) => {
    e.stopPropagation();
    onChange("");
  };

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  // Build calendar grid
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const minParsed = minDate ? new Date(minDate + "T00:00:00") : null;

  const isDayDisabled = (day) => {
    if (!minParsed || !day) return false;
    const d = new Date(viewYear, viewMonth, day);
    return d < minParsed;
  };

  const isDaySelected = (day) => {
    if (!parsed || !day) return false;
    return (
      parsed.getFullYear() === viewYear &&
      parsed.getMonth() === viewMonth &&
      parsed.getDate() === day
    );
  };

  const isToday = (day) => {
    return (
      day &&
      today.getFullYear() === viewYear &&
      today.getMonth() === viewMonth &&
      today.getDate() === day
    );
  };

  const handleOpen = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + window.scrollY, // Position right below the button
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    }
    setOpen(!open);
    setMode("days");
  };

  // Year range for year picker
  const yearRange = [];
  for (let y = viewYear - 6; y <= viewYear + 6; y++) yearRange.push(y);

  const displayValue = parsed
    ? parsed.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <div ref={containerRef} className="relative z-[1000]">
      {/* Trigger */}
      <button
        type="button"
        onClick={handleOpen}
        className={`w-full flex items-center justify-between gap-3 px-5 py-4 rounded-xl border text-left transition-all focus:outline-none ${
          open
            ? "border-gold-400/60 bg-navy-800"
            : "border-gold-400/20 bg-navy-800 hover:border-gold-400/40"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <CalendarDays
            className={`w-5 h-5 flex-shrink-0 ${displayValue ? "text-gold-400" : "text-cream/30"}`}
          />
          <span
            className={`text-base truncate ${displayValue ? "text-cream font-serif" : "text-cream/30"}`}
          >
            {displayValue || placeholder}
          </span>
        </div>
        {displayValue && (
          <span
            onClick={clear}
            className="flex-shrink-0 text-cream/25 hover:text-cream/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </span>
        )}
      </button>

      {/* Dropdown Calendar */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={calendarRef}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                style={{
                  position: "absolute",
                  top: coords.top + 8, // 8px gap
                  left: coords.left,
                  width: Math.max(coords.width, 340), // Ensure it's at least 340px
                  zIndex: 9999, // High z-index on the portal level
                }}
                className="bg-navy-900 border border-gold-400/30 rounded-2xl overflow-hidden shadow-2xl shadow-black/80"
              >
                {/* Header */}
                <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gold-400/10">
                  <button
                    onClick={prevMonth}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-cream/40 hover:text-gold-400 hover:bg-gold-400/10 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-2">
                    {/* Month button */}
                    <button
                      onClick={() => setMode(mode === "months" ? "days" : "months")}
                      className={`px-3 py-1.5 rounded-lg text-sm font-display font-bold tracking-wide transition-colors ${
                        mode === "months"
                          ? "text-gold-400 bg-gold-400/20"
                          : "text-cream hover:text-gold-400 hover:bg-gold-400/10"
                      }`}
                    >
                      {MONTHS[viewMonth]}
                    </button>

                    {/* Year button */}
                    <button
                      onClick={() => setMode(mode === "years" ? "days" : "years")}
                      className={`px-3 py-1.5 rounded-lg text-sm font-mono font-bold transition-colors ${
                        mode === "years"
                          ? "text-gold-400 bg-gold-400/20"
                          : "text-cream hover:text-gold-400 hover:bg-gold-400/10"
                      }`}
                    >
                      {viewYear}
                    </button>
                  </div>

                  <button
                    onClick={nextMonth}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-cream/40 hover:text-gold-400 hover:bg-gold-400/10 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Day headers */}
                {mode === "days" && (
                  <div className="px-4 pt-4">
                    <div className="grid grid-cols-7 mb-2">
                      {DAYS.map((d) => (
                        <div
                          key={d}
                          className="text-center text-xs font-mono text-cream/25 py-1"
                        >
                          {d}
                        </div>
                      ))}
                    </div>

                    {/* Day cells */}
                    <div className="grid grid-cols-7 gap-y-1 pb-4">
                      {cells.map((day, idx) => {
                        const selected = isDaySelected(day);
                        const disabled = isDayDisabled(day);
                        const todayCell = isToday(day);
                        return (
                          <div key={idx} className="flex items-center justify-center">
                            {day ? (
                              <button
                                onClick={() => !disabled && selectDay(day)}
                                disabled={disabled}
                                className={`w-9 h-9 rounded-full text-sm font-mono transition-all focus:outline-none
                              ${
                                selected
                                  ? "bg-gold-400 text-navy-950 font-bold"
                                  : disabled
                                    ? "text-cream/15 cursor-not-allowed"
                                    : todayCell
                                      ? "text-gold-400 border border-gold-400/40 hover:bg-gold-400/20"
                                      : "text-cream/70 hover:bg-gold-400/20 hover:text-cream"
                              }`}
                              >
                                {day}
                              </button>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Month picker */}
                {mode === "months" && (
                  <div className="grid grid-cols-3 gap-2 p-4">
                    {MONTHS.map((m, i) => (
                      <button
                        key={m}
                        onClick={() => {
                          setViewMonth(i);
                          setMode("days");
                        }}
                        className={`py-2.5 rounded-xl text-sm font-serif transition-colors ${
                          i === viewMonth
                            ? "bg-gold-400 text-navy-950 font-bold"
                            : "text-cream/60 hover:bg-gold-400/20 hover:text-cream"
                        }`}
                      >
                        {m.slice(0, 3)}
                      </button>
                    ))}
                  </div>
                )}

                {/* Year picker */}
                {mode === "years" && (
                  <div className="grid grid-cols-4 gap-2 p-4">
                    {yearRange.map((y) => (
                      <button
                        key={y}
                        onClick={() => {
                          setViewYear(y);
                          setMode("days");
                        }}
                        className={`py-2.5 rounded-xl text-sm font-mono transition-colors ${
                          y === viewYear
                            ? "bg-gold-400 text-navy-950 font-bold"
                            : "text-cream/60 hover:bg-gold-400/20 hover:text-cream"
                        }`}
                      >
                        {y}
                      </button>
                    ))}
                  </div>
                )}

                {/* Footer hint */}
                <div className="px-5 pb-4">
                  <p className="text-cream/20 text-xs font-mono text-center">
                    {MONTHS[viewMonth]} {viewYear}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
