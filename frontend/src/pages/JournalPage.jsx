import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Scale, PanelLeftOpen, X, BookOpen, Plus } from "lucide-react";

import JournalEditor from "../components/JournalEditor";
import JournalSidebar from "../components/JournalSidebar";
import { useGetJournalList } from "../hooks/useJournal";

// ─── Hook: detect if we're on a mobile viewport ───────────────────────────────
function useIsMobile(breakpoint = 1024) {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < breakpoint);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < breakpoint);
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [breakpoint]);

  return isMobile;
}

export default function JournalPage() {
  const { accessKey } = useParams();
  const isMobile = useIsMobile();

  const [selectedId, setSelectedId] = useState(null);
  const [isNewEntry, setIsNewEntry] = useState(false);

  // Desktop: resizable sidebar
  const [sidebarWidth, setSidebarWidth] = useState(300);
  const [isResizing, setIsResizing] = useState(false);

  // Mobile: drawer open/close
  const [drawerOpen, setDrawerOpen] = useState(false);

  // ── Desktop resize logic ───────────────────────────────────────────────
  const startResizing = useCallback(() => setIsResizing(true), []);
  const stopResizing = useCallback(() => setIsResizing(false), []);

  const resize = useCallback(
    (e) => {
      if (isResizing) {
        setSidebarWidth(Math.min(Math.max(240, e.clientX), 900));
      }
    },
    [isResizing],
  );

  useEffect(() => {
    window.addEventListener("mousemove", resize);
    window.addEventListener("mouseup", stopResizing);
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [resize, stopResizing]);

  // ── Close drawer when rotating to desktop ─────────────────────────────
  useEffect(() => {
    if (!isMobile) setDrawerOpen(false);
  }, [isMobile]);

  const { entries, isLoading, isError, error } = useGetJournalList(accessKey);
  const isUnauthorized = isError && error?.status === 401;

  // Auto-select first entry on load
  useEffect(() => {
    if (entries?.length > 0 && !selectedId && !isNewEntry) {
      setSelectedId(entries[0]._id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries]);

  const handleNewEntry = () => {
    setSelectedId(null);
    setIsNewEntry(true);
    setDrawerOpen(false); // close drawer so editor is visible on mobile
  };

  const handleSelect = (id) => {
    setSelectedId(id);
    setIsNewEntry(false);
    setDrawerOpen(false); // navigate to editor on mobile
  };

  const handleAfterDelete = () => {
    setSelectedId(null);
    setIsNewEntry(false);
  };

  if (isUnauthorized) return <AccessDenied />;

  const editorId = isNewEntry ? null : selectedId;

  // ── MOBILE ────────────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <div
        className="flex flex-col h-screen w-full overflow-hidden"
        style={{ background: "#060e1a" }}
      >
        {/* Mobile top bar */}
        <div
          className="flex-shrink-0 flex items-center justify-between px-4 h-12 z-20"
          style={{
            borderBottom: "1px solid rgba(201,168,76,0.1)",
            background: "rgba(6,14,26,0.95)",
            backdropFilter: "blur(12px)",
          }}
        >
          {/* Left: drawer toggle */}
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-2 text-cream/40 hover:text-gold-400 transition-colors"
            aria-label="Open entries list"
          >
            <PanelLeftOpen className="w-5 h-5" />
            <span className="font-mono text-xs uppercase tracking-widest">Entries</span>
          </button>

          {/* Center: title */}
          <div className="flex items-center gap-2">
            <Scale className="w-3.5 h-3.5 text-gold-400/40" />
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold-400/40">
              Journal
            </span>
          </div>

          {/* Right: new entry */}
          <button
            onClick={handleNewEntry}
            className="flex items-center gap-1.5 text-cream/40 hover:text-gold-400 transition-colors"
            aria-label="New entry"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Editor — fills remaining space */}
        <div className="flex-1 overflow-hidden">
          <motion.div
            key={editorId ?? "new"}
            className="h-full"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
          >
            <JournalEditor
              accessKey={accessKey}
              selectedId={editorId}
              onAfterDelete={handleAfterDelete}
            />
          </motion.div>
        </div>

        {/* Drawer overlay */}
        <AnimatePresence>
          {drawerOpen && (
            <>
              {/* Scrim */}
              <motion.div
                className="fixed inset-0 z-30"
                style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(2px)" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setDrawerOpen(false)}
              />

              {/* Drawer panel */}
              <motion.div
                className="fixed inset-y-0 left-0 z-40 flex flex-col"
                style={{
                  width: "min(85vw, 340px)",
                  background: "rgba(6,14,26,0.98)",
                  borderRight: "1px solid rgba(201,168,76,0.12)",
                  boxShadow: "8px 0 40px rgba(0,0,0,0.5)",
                }}
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 400, damping: 38 }}
              >
                {/* Drawer header */}
                <div
                  className="flex items-center justify-between px-4 h-12 flex-shrink-0"
                  style={{ borderBottom: "1px solid rgba(201,168,76,0.1)" }}
                >
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-gold-400/50" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold-400/50">
                      All Entries
                    </span>
                  </div>
                  <button
                    onClick={() => setDrawerOpen(false)}
                    className="text-cream/25 hover:text-cream/60 transition-colors p-1"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Sidebar content — fills drawer */}
                <div className="flex-1 overflow-hidden">
                  <JournalSidebar
                    entries={entries}
                    selectedId={selectedId}
                    onSelect={handleSelect}
                    onNewEntry={handleNewEntry}
                    isLoading={isLoading}
                    isError={isError && !isUnauthorized}
                    width="100%"
                    hideBorder
                  />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // ── DESKTOP ───────────────────────────────────────────────────────────
  return (
    <div
      className="flex h-screen w-full overflow-hidden"
      style={{
        background: "#060e1a",
        cursor: isResizing ? "col-resize" : "default",
        userSelect: isResizing ? "none" : "auto",
      }}
    >
      <JournalSidebar
        entries={entries}
        selectedId={selectedId}
        onSelect={handleSelect}
        onNewEntry={handleNewEntry}
        isLoading={isLoading}
        isError={isError && !isUnauthorized}
        width={sidebarWidth}
      />

      {/* Resize handle */}
      <div
        onMouseDown={startResizing}
        className="relative z-10 w-1 group cursor-col-resize transition-colors hover:bg-gold-400/30"
        style={{ background: isResizing ? "rgba(201,168,76,0.3)" : "transparent" }}
      >
        <div className="absolute inset-y-0 -left-1 -right-1 cursor-col-resize" />
      </div>

      <motion.div
        key={editorId ?? "new"}
        className="flex-1 flex overflow-hidden"
        initial={{ opacity: 0, x: 8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
      >
        <JournalEditor
          accessKey={accessKey}
          selectedId={editorId}
          onAfterDelete={handleAfterDelete}
        />
      </motion.div>
    </div>
  );
}

// ─── Access denied screen ─────────────────────────────────────────────────────
function AccessDenied() {
  return (
    <div
      className="h-screen flex flex-col items-center justify-center gap-6"
      style={{ background: "#060e1a" }}
    >
      <div
        className="w-20 h-20 rounded-full flex items-center justify-center"
        style={{
          background: "rgba(248,113,113,0.08)",
          border: "1px solid rgba(248,113,113,0.25)",
        }}
      >
        <Lock className="w-9 h-9 text-red-400/60" />
      </div>
      <div className="text-center space-y-2">
        <p className="font-display text-2xl text-cream/60 font-bold">Access Denied</p>
        <p className="text-cream/30 font-serif italic text-sm">
          Invalid journal key. This page doesn't exist for you.
        </p>
      </div>
      <div className="flex items-center gap-3 mt-2">
        <div className="h-px w-8" style={{ background: "rgba(201,168,76,0.2)" }} />
        <Scale className="w-4 h-4 text-gold-400/25" />
        <div className="h-px w-8" style={{ background: "rgba(201,168,76,0.2)" }} />
      </div>
    </div>
  );
}
