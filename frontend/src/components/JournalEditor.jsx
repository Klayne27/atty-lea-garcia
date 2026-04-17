import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Save,
  Trash2,
  Pin,
  PinOff,
  Upload,
  X,
  Loader2,
  ImagePlus,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  useJournalEntry,
  useCreateEntry,
  useUpdateEntry,
  useDeleteEntry,
  usePinEntry,
  uploadToCloudinary,
} from "../hooks/useJournal";

const MOODS = [
  { value: "", label: "Clear Mood" },
  
  // The Academic Grind
  { value: "ambitious", label: "Ambitious", color: "rgba(190, 155, 123, 0.7)" }, // Walnut briefcase vibe
  { value: "determined", label: "Determined", color: "rgba(223, 131, 26, 0.7)" }, // Deep focus amber
  { value: "overwhelmed", label: "Overwhelmed", color: "rgba(127, 29, 29, 0.7)" }, // Crimson "finals week" red
  
  // State of Mind
  { value: "reflective", label: "Reflective", color: "rgba(167, 139, 250, 0.7)" }, // Lavender introspection
  { value: "grateful", label: "Grateful", color: "rgba(52, 211, 153, 0.7)" },   // Emerald gratitude
  { value: "anxious", label: "Anxious", color: "rgba(248, 113, 113, 0.7)" },    // Soft alert red
  
  // Life & Energy
  { value: "social", label: "Social", color: "rgba(244, 114, 182, 0.7)" },      // Rosy cocktail pink
  { value: "serene", label: "Serene", color: "rgba(165, 180, 252, 0.7)" },      // Periwinkle peace
  { value: "tired", label: "Tired", color: "rgba(148, 163, 184, 0.7)" },        // Slate blue/grey
  { value: "proud", label: "Proud", color: "rgba(96, 165, 250, 0.7)" },         // Law school blue
];
const fmt = (dateStr) =>
  new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

export default function JournalEditor({ accessKey, selectedId, onAfterDelete }) {
  // ── Remote data ──────────────────────────────────────────────────────────
  const { data: entry, isLoading: loadingEntry } = useJournalEntry(accessKey, selectedId);
  const createEntry = useCreateEntry(accessKey);
  const updateEntry = useUpdateEntry(accessKey);
  const deleteEntry = useDeleteEntry(accessKey);
  const pinEntry = usePinEntry(accessKey);

  // ── Local editor state ───────────────────────────────────────────────────
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState("");
  const [images, setImages] = useState([]); // { url, publicId }[]
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [saveStatus, setSaveStatus] = useState(null); // null | "saving" | "saved" | "error"
  const [isDirty, setIsDirty] = useState(false);

  const fileInputRef = useRef(null);
  const textAreaRef = useRef(null);
  const isNew = !selectedId;

  useEffect(() => {
    if (textAreaRef.current) {
      // We must reset the height momentarily to get the correct scrollHeight
      textAreaRef.current.style.height = "auto";
      textAreaRef.current.style.height = `${textAreaRef.current.scrollHeight}px`;
    }
  }, [body]); // Re-run the effect when the value changes

  // ── Populate editor when entry loads ────────────────────────────────────
  useEffect(() => {
    if (entry) {
      setTitle(entry.title ?? "");
      setBody(entry.body ?? "");
      setMood(entry.mood ?? "");
      setImages(entry.images ?? []);
      setIsDirty(false);
    }
  }, [entry]);

  // ── Reset for new entry ──────────────────────────────────────────────────
  useEffect(() => {
    if (isNew) {
      setTitle("");
      setBody("");
      setMood("");
      setImages([]);
      setIsDirty(false);
      setSaveStatus(null);
    }
  }, [isNew]);

  // ── Auto-save debounce ───────────────────────────────────────────────────
  useEffect(() => {
    if (!isDirty || isNew) return;
    const id = setTimeout(() => handleSave("auto"), 2500);
    return () => clearTimeout(id);
  }, [title, body, mood, images, isDirty]);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const mark = () => setIsDirty(true);

  const handleSave = async (source = "manual") => {
    if (!title.trim()) return;
    setSaveStatus("saving");
    try {
      const payload = { title, body, mood, images };
      if (isNew) {
        await createEntry.mutateAsync(payload);
      } else {
        await updateEntry.mutateAsync({ id: selectedId, ...payload });
      }
      setIsDirty(false);
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus(null), 2000);
    } catch {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    if (!window.confirm("Delete this entry permanently?")) return;
    await deleteEntry.mutateAsync(selectedId);
    onAfterDelete?.();
  };

  const handlePin = () => {
    if (selectedId) pinEntry.mutate(selectedId);
  };

  // ── Image upload ─────────────────────────────────────────────────────────
  const handleFiles = async (files) => {
    setUploadError("");
    const remaining = 9 - images.length;
    const toUpload = Array.from(files).slice(0, remaining);

    if (toUpload.length === 0) {
      setUploadError("Maximum 9 images per entry.");
      return;
    }

    setUploading(true);
    try {
      const results = await Promise.all(toUpload.map(uploadToCloudinary));
      setImages((prev) => [...prev, ...results].slice(0, 9));
      mark();
    } catch (err) {
      setUploadError(err.message || "Upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (publicId) => {
    setImages((prev) => prev.filter((img) => img.publicId !== publicId));
    mark();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  // ── Empty state ──────────────────────────────────────────────────────────
  if (!selectedId && !isNew) {
    return <EmptyState />;
  }

  if (loadingEntry && !isNew) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-gold-400 animate-spin" />
      </div>
    );
  }

  return (
    <div
      className="flex-1 flex flex-col overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg, rgba(10,22,40,0.97) 0%, rgba(6,14,26,1) 100%)",
      }}
    >
      {/* ── Toolbar ─────────────────────────────────────────── */}
      <div
        className="flex-shrink-0 flex items-center justify-between px-6 py-3.5 gap-4"
        style={{ borderBottom: "1px solid rgba(201,168,76,0.1)" }}
      >
        <div className="flex items-center gap-2">
          {/* Save status */}
          <AnimatePresence mode="wait">
            {saveStatus === "saving" && (
              <motion.span
                key="saving"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 text-cream/40 font-mono text-xs"
              >
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…
              </motion.span>
            )}
            {saveStatus === "saved" && (
              <motion.span
                key="saved"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 text-emerald-400 font-mono text-xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Saved
              </motion.span>
            )}
            {saveStatus === "error" && (
              <motion.span
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 text-red-400 font-mono text-xs"
              >
                <AlertCircle className="w-3.5 h-3.5" /> Save failed
              </motion.span>
            )}
            {saveStatus === null && isDirty && (
              <motion.span
                key="dirty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-cream/25 font-mono text-xs"
              >
                Unsaved changes
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-2">
          {/* Pin */}
          {!isNew && (
            <motion.button
              onClick={handlePin}
              className="p-2 rounded-lg transition-colors"
              style={{ color: entry?.pinned ? "#C9A84C" : "rgba(245,240,232,0.3)" }}
              title={entry?.pinned ? "Unpin" : "Pin"}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
            >
              {entry?.pinned ? (
                <Pin className="w-4 h-4" />
              ) : (
                <PinOff className="w-4 h-4" />
              )}
            </motion.button>
          )}

          {/* Delete */}
          {!isNew && (
            <motion.button
              onClick={handleDelete}
              className="p-2 rounded-lg text-cream/25 hover:text-red-400 transition-colors"
              title="Delete entry"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
            >
              <Trash2 className="w-4 h-4" />
            </motion.button>
          )}

          {/* Save */}
          <motion.button
            onClick={() => handleSave("manual")}
            disabled={!title.trim() || saveStatus === "saving"}
            className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm text-navy-950 disabled:opacity-40 transition-all"
            style={{ background: "linear-gradient(135deg, #C9A84C, #D4AF37)" }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Save className="w-3.5 h-3.5" />
            {isNew ? "Create" : "Save"}
          </motion.button>
        </div>
      </div>

      {/* ── Editor body ─────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
        {/* Date */}
        {!isNew && entry?.updatedAt && (
          <p className="text-cream/25 font-mono text-xs">{fmt(entry.updatedAt)}</p>
        )}

        {/* Title */}
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            mark();
          }}
          placeholder="Entry title…"
          maxLength={200}
          className="w-full bg-transparent font-display text-3xl text-cream placeholder-cream/20 focus:outline-none leading-tight"
          style={{ caretColor: "#C9A84C" }}
        />

        {/* Mood picker */}
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button
              key={m.value}
              onClick={() => {
                setMood(m.value);
                mark();
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-mono transition-all"
              style={{
                background:
                  mood === m.value
                    ? (m.color?.replace("0.7", "0.15") ?? "rgba(201,168,76,0.15)")
                    : "rgba(255,255,255,0.04)",
                border: `1px solid ${mood === m.value ? (m.color ?? "rgba(201,168,76,0.5)") : "rgba(255,255,255,0.08)"}`,
                color:
                  mood === m.value
                    ? (m.color?.replace("0.7", "1") ?? "#C9A84C")
                    : "rgba(245,240,232,0.4)",
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Divider */}
        <div style={{ height: "1px", background: "rgba(201,168,76,0.1)" }} />

        {/* Body textarea */}
        <textarea
          ref={textAreaRef}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            mark();
          }}
          placeholder="Write something worth remembering…"
          rows={14}
          className="w-full bg-transparent text-cream/85 font-serif text-xl leading-relaxed placeholder-cream/20 focus:outline-none resize-none"
          style={{ caretColor: "#C9A84C" }}
        />

        {/* ── Image section ─────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-cream/40 font-mono text-xs uppercase tracking-wider">
              Images ({images.length} / 9)
            </p>
            {images.length < 9 && (
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-1.5 text-xs font-mono text-gold-400/70 hover:text-gold-400 transition-colors"
              >
                {uploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="w-3.5 h-3.5" />
                )}
                {uploading ? "Uploading…" : "Add image"}
              </button>
            )}
          </div>

          {/* Error */}
          {uploadError && (
            <p className="text-red-400 font-mono text-xs mb-3">{uploadError}</p>
          )}

          {/* Drop zone */}
          {images.length < 9 && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all mb-4"
              style={{
                height: "64px",
                border: "1px dashed rgba(201,168,76,0.2)",
                background: "rgba(15,32,64,0.4)",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.borderColor = "rgba(201,168,76,0.45)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.borderColor = "rgba(201,168,76,0.2)")
              }
            >
              <Upload className="w-4 h-4 text-cream/25" />
              <span className="text-cream/30 font-mono text-xs">
                Drop images here or click to browse
              </span>
            </div>
          )}

          {/* Image grid */}
          {images.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {images.map((img) => (
                <motion.div
                  key={img.publicId}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative group rounded-xl overflow-hidden"
                  style={{ aspectRatio: "16/9" }}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    style={{ background: "rgba(0,0,0,0.55)" }}
                  >
                    <button
                      onClick={() => removeImage(img.publicId)}
                      className="w-8 h-8 rounded-full bg-red-600/90 flex items-center justify-center text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div
      className="flex-1 flex flex-col items-center justify-center gap-4"
      style={{ background: "rgba(6,14,26,0.98)" }}
    >
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center"
        style={{
          background: "rgba(201,168,76,0.08)",
          border: "1px solid rgba(201,168,76,0.2)",
        }}
      >
        <Save className="w-7 h-7 text-gold-400/40" />
      </div>
      <p className="text-cream/30 font-serif italic text-base">
        Select an entry or create a new one.
      </p>
    </div>
  );
}
