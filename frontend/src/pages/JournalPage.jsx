import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, Scale } from "lucide-react";

import JournalEditor from "../components/JournalEditor";
import JournalSidebar from "../components/JournalSidebar";
import { useJournalList } from "../hooks/useJournal";

// ─── Access Guard ─────────────────────────────────────────────────────────────
// The page is rendered only when the URL contains the correct key.
// The key is never validated client-side — it's just forwarded to the API.
// A 401 response from the backend triggers the access-denied screen.

export default function JournalPage() {
  const { accessKey } = useParams();
  const navigate = useNavigate();

const [selectedId, setSelectedId] = useState(() => {
  return null;
});  const [isNewEntry, setIsNewEntry] = useState(false);
  const hasAutoSelected = useRef(false); // Track initial load

  const [sidebarWidth, setSidebarWidth] = useState(300);
  const [isResizing, setIsResizing] = useState(false);

  const startResizing = useCallback(() => setIsResizing(true), []);
  const stopResizing = useCallback(() => setIsResizing(false), []);

  const resize = useCallback(
    (e) => {
      if (isResizing) {
        const newWidth = Math.min(Math.max(240, e.clientX), 900);
        setSidebarWidth(newWidth);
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

  const { data: entries, isLoading, isError, error } = useJournalList(accessKey);
  const isUnauthorized = isError && error?.status === 401;

  // FIXED AUTO-SELECT LOGIC
useEffect(() => {
  if (entries?.length > 0 && !hasAutoSelected.current && !isNewEntry && !selectedId) {
    // Schedule the update for the next frame to avoid cascading render error
    requestAnimationFrame(() => {
      setSelectedId(entries[0]._id);
      hasAutoSelected.current = true;
    });
  }
}, [entries, isNewEntry, selectedId]);

  const handleNewEntry = () => {
    setSelectedId(null);
    setIsNewEntry(true);
  };

  const handleSelect = (id) => {
    setSelectedId(id);
    setIsNewEntry(false);
  };

  const handleAfterDelete = () => {
    setSelectedId(null);
    setIsNewEntry(false);
    // Reset auto-select so it picks the next available entry
    hasAutoSelected.current = false;
  };

  if (isUnauthorized) return <AccessDenied />;

  const editorId = isNewEntry ? null : selectedId;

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

      <div
        onMouseDown={startResizing}
        className="relative z-10 w-1 group cursor-col-resize transition-colors hover:bg-gold-400/30"
        style={{
          background: isResizing ? "rgba(201,168,76,0.3)" : "transparent",
        }}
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
