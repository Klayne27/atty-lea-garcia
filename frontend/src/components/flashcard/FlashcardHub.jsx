import { useMemo, useState, useEffect, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  BookOpen,
  Shuffle,
  Plus,
  Layers,
  X,
  Check,
} from "lucide-react";
import { useSubjectTree } from "../../hooks/useSyllabus";
import {
  getCardsForNode,
  useCardsBySubject,
  useDeleteFlashcard,
  useUpdateFlashcard,
} from "../../hooks/useFlashcard";
import { useStudyStore } from "../../store/studyStore";
import FlashCard from "./FlashCard";

// ─── helpers ─────────────────────────────────────────────────────────────────
function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── FlashcardHub ─────────────────────────────────────────────────────────────
export default function FlashcardHub() {
  const { slug } = useParams();

  const { data: treeData, isLoading: treeLoading } = useSubjectTree(slug);
  const subject = treeData?.subject;
  const rawNodes = treeData?.nodes ?? [];
  const subjectId = subject?._id?.toString();
  const color = subject?.color ?? "#C9A84C";

  const { data: allCards = [], isLoading: cardsLoading } = useCardsBySubject(subjectId);
  const { openFlashcardCreator } = useStudyStore();

  const updateMutation = useUpdateFlashcard();
  const deleteMutation = useDeleteFlashcard();

  // ── UI state ────────────────────────────────────────────────────────────────
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [nodeSearch, setNodeSearch] = useState("");
  const [isShuffled, setIsShuffled] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [editingCard, setEditingCard] = useState(null);
  const [editFront, setEditFront] = useState("");
  const [editBack, setEditBack] = useState("");

  // ── Nodes that have cards (with counts) ────────────────────────────────────
  const nodesWithCounts = useMemo(
    () =>
      rawNodes
        .map((n) => ({
          ...n,
          cardCount: getCardsForNode(n._id.toString(), allCards).length,
        }))
        .filter((n) => n.cardCount > 0),
    [rawNodes, allCards],
  );

  const filteredNodes = useMemo(() => {
    const q = nodeSearch.trim().toLowerCase();
    return q
      ? nodesWithCounts.filter((n) => n.title.toLowerCase().includes(q))
      : nodesWithCounts;
  }, [nodesWithCounts, nodeSearch]);

  // ── Cards for selected node ────────────────────────────────────────────────
  const baseCards = useMemo(
    () => (selectedNodeId ? getCardsForNode(selectedNodeId, allCards) : []),
    [selectedNodeId, allCards],
  );

  const cards = useMemo(
    () => (isShuffled ? shuffleArr(baseCards) : baseCards),
    [baseCards, isShuffled],
  );

  const selectedNode = useMemo(
    () => rawNodes.find((n) => n._id.toString() === selectedNodeId) ?? null,
    [rawNodes, selectedNodeId],
  );

  const hasCards = cards.length > 0;
  const currentCard = cards[currentIndex] ?? null;

  // ── Keyboard navigation ────────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (editingCard) return;
      if (e.key === "ArrowRight")
        setCurrentIndex((i) => Math.min(i + 1, cards.length - 1));
      if (e.key === "ArrowLeft") setCurrentIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [cards.length, editingCard]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSelectNode = useCallback((id) => {
    setSelectedNodeId(id);
    setCurrentIndex(0);
    setIsShuffled(false);
  }, []);

  const handleShuffle = () => {
    setIsShuffled((s) => !s);
    setCurrentIndex(0);
  };

  const handleEdit = (card) => {
    setEditingCard(card);
    setEditFront(card.front);
    setEditBack(card.back);
  };

  const handleEditSave = () => {
    if (!editingCard) return;
    updateMutation.mutate(
      {
        id: editingCard._id,
        front: editFront,
        back: editBack,
        nodeId: editingCard.nodeId?.toString(),
        path: editingCard.path ?? [],
        subjectId: editingCard.subjectId?.toString(),
      },
      { onSuccess: () => setEditingCard(null) },
    );
  };

  const handleDelete = (card) => {
    const cardsBefore = cards.length;
    deleteMutation.mutate(
      {
        id: card._id,
        nodeId: card.nodeId?.toString(),
        path: card.path ?? [],
        subjectId: card.subjectId?.toString(),
      },
      {
        onSuccess: () => {
          setCurrentIndex((i) => {
            const nextLength = cardsBefore - 1;
            if (nextLength === 0) return 0;
            return Math.min(i, nextLength - 1);
          });
        },
      },
    );
  };

  const isLoading = treeLoading || cardsLoading;

  return (
    <div className="relative min-h-screen">
      {/* ── Backdrop ──────────────────────────────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div className="absolute inset-0 bg-[#050d1a]" />
        <motion.div
          className="absolute"
          style={{
            top: "-20%",
            left: "-15%",
            width: "70%",
            height: "70%",
            background: `radial-gradient(ellipse, ${color}12 0%, transparent 65%)`,
            filter: "blur(50px)",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2 }}
        />
        <div
          className="absolute"
          style={{
            bottom: "-20%",
            right: "-10%",
            width: "55%",
            height: "55%",
            background: `radial-gradient(ellipse, ${color}0A 0%, transparent 65%)`,
            filter: "blur(40px)",
          }}
        />
        {/* ruled lines */}
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="absolute left-0 right-0 h-px"
            style={{
              top: `${8 + i * 9}%`,
              background: `linear-gradient(90deg, transparent 5%, ${color}0D 30%, ${color}0D 70%, transparent 95%)`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto py-16 md:py-20 px-6">
        {/* ── Page header ──────────────────────────────────────────────────── */}
        <motion.div
          className="mb-10"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <Link
            to={`/study/${slug}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs mb-6 transition-colors group"
            style={{ color: "rgba(245,240,232,0.25)" }}
          >
            <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span className="group-hover:text-cream/50 transition-colors">
              {subject?.name ?? "Subject"}
            </span>
          </Link>

          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 flex items-center justify-center flex-shrink-0"
                style={{
                  background: `${color}15`,
                  border: `1px solid ${color}30`,
                  clipPath: "polygon(0 0, 80% 0, 100% 20%, 100% 100%, 20% 100%, 0 80%)",
                }}
              >
                <BookOpen className="w-4 h-4" style={{ color }} />
              </div>
              <div>
                <h1 className="font-display text-2xl md:text-3xl text-cream font-black tracking-tight">
                  Flashcards
                </h1>
                <p
                  className="font-mono text-[11px] mt-0.5"
                  style={{ color: `${color}60` }}
                >
                  {isLoading
                    ? "Loading…"
                    : `${nodesWithCounts.length} topics · ${allCards.length} cards`}
                </p>
              </div>
            </div>

            <button
              onClick={() => openFlashcardCreator(selectedNode, slug)}
              className="flex items-center gap-1.5 font-mono text-xs px-4 py-2 transition-all"
              style={{
                background: `${color}10`,
                border: `1px solid ${color}30`,
                color: `${color}80`,
                clipPath:
                  "polygon(0 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 0 100%)",
                paddingRight: 18,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = `${color}1C`;
                e.currentTarget.style.color = color;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = `${color}10`;
                e.currentTarget.style.color = `${color}80`;
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              New Card
            </button>
          </div>
        </motion.div>

        {/* ── Two-panel layout ─────────────────────────────────────────────── */}
        <div className="flex flex-col lg:flex-row gap-5 items-start">
          {/* ─── Left: topic picker ──────────────────────────────────────── */}
          <motion.div
            className="w-full lg:w-72 xl:w-80 flex-shrink-0"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12, duration: 0.45 }}
          >
            <div
              className="flex flex-col"
              style={{
                background:
                  "linear-gradient(160deg, rgba(15,32,64,0.75) 0%, rgba(6,14,26,0.92) 100%)",
                backdropFilter: "blur(14px)",
                border: `1px solid ${color}18`,
                clipPath:
                  "polygon(0 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%)",
                maxHeight: "75vh",
                overflow: "hidden",
              }}
            >
              {/* Header */}
              <div
                className="px-4 py-3 flex-shrink-0"
                style={{ borderBottom: `1px solid ${color}12` }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: color, boxShadow: `0 0 5px ${color}` }}
                  />
                  <span
                    className="font-mono text-[10px] uppercase tracking-[0.25em]"
                    style={{ color: `${color}60` }}
                  >
                    Topics
                  </span>
                  {allCards.length > 0 && (
                    <span
                      className="ml-auto font-mono text-[10px]"
                      style={{ color: `${color}35` }}
                    >
                      {allCards.length} total
                    </span>
                  )}
                </div>

                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-cream/20 pointer-events-none" />
                  <input
                    value={nodeSearch}
                    onChange={(e) => setNodeSearch(e.target.value)}
                    placeholder="Search topics…"
                    className="w-full pl-7 pr-3 py-2 font-mono text-xs text-cream/70 placeholder-cream/20 focus:outline-none rounded"
                    style={{
                      background: "rgba(6,14,26,0.6)",
                      border: `1px solid ${nodeSearch ? color + "35" : "rgba(255,255,255,0.06)"}`,
                      caretColor: color,
                    }}
                  />
                </div>
              </div>

              {/* Node list */}
              <div className="flex-1 overflow-y-auto py-1 min-h-0">
                {isLoading ? (
                  <div className="p-3 space-y-1.5">
                    {[...Array(6)].map((_, i) => (
                      <div
                        key={i}
                        className="h-9 rounded animate-pulse"
                        style={{
                          background: `${color}07`,
                          animationDelay: `${i * 55}ms`,
                        }}
                      />
                    ))}
                  </div>
                ) : filteredNodes.length === 0 ? (
                  <div className="flex flex-col items-center py-10 gap-2">
                    <Layers className="w-6 h-6 text-cream/10" />
                    <p className="font-mono text-xs text-cream/20">
                      {allCards.length === 0 ? "No cards yet" : "No matches"}
                    </p>
                  </div>
                ) : (
                  filteredNodes.map((node) => {
                    const isSelected = node._id.toString() === selectedNodeId;
                    return (
                      <button
                        key={node._id}
                        onClick={() => handleSelectNode(node._id.toString())}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-all"
                        style={{
                          background: isSelected ? `${color}10` : "transparent",
                          borderLeft: `2px solid ${isSelected ? color : "transparent"}`,
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected)
                            e.currentTarget.style.background = `${color}07`;
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected)
                            e.currentTarget.style.background = "transparent";
                        }}
                      >
                        <div className="flex-1 min-w-0">
                          <p
                            className="font-mono text-xs truncate"
                            style={{
                              color: isSelected
                                ? "rgba(245,240,232,0.9)"
                                : "rgba(245,240,232,0.45)",
                            }}
                          >
                            {node.title}
                          </p>
                        </div>
                        <span
                          className="flex-shrink-0 font-mono text-[9px] px-1.5 py-0.5"
                          style={{
                            background: isSelected ? `${color}22` : `${color}0C`,
                            color: isSelected ? color : `${color}55`,
                            border: `1px solid ${isSelected ? color + "35" : "transparent"}`,
                            borderRadius: 2,
                          }}
                        >
                          {node.cardCount}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              <div
                className="flex-shrink-0 px-3 py-2.5"
                style={{ borderTop: `1px solid ${color}10` }}
              >
                <button
                  onClick={() => openFlashcardCreator(selectedNode, slug)}
                  className="w-full flex items-center justify-center gap-1.5 py-2 font-mono text-xs transition-all rounded"
                  style={{
                    background: `${color}0A`,
                    border: `1px solid ${color}1A`,
                    color: `${color}60`,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = `${color}16`;
                    e.currentTarget.style.color = color;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `${color}0A`;
                    e.currentTarget.style.color = `${color}60`;
                  }}
                >
                  <Plus className="w-3 h-3" />
                  {selectedNode ? "Add Card to Topic" : "New Flashcard"}
                </button>
              </div>
            </div>
          </motion.div>

          {/* ─── Right: study area ───────────────────────────────────────── */}
          <motion.div
            className="flex-1 min-w-0"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.18, duration: 0.45 }}
          >
            <AnimatePresence mode="wait">
              {!selectedNodeId ? (
                <motion.div
                  key="pick"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <EmptyPicker color={color} />
                </motion.div>
              ) : !hasCards ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <EmptyCards
                    color={color}
                    nodeTitle={selectedNode?.title}
                    onCreate={() => openFlashcardCreator(selectedNode, slug)}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="study"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <StudyArea
                    cards={cards}
                    currentIndex={currentIndex}
                    setCurrentIndex={setCurrentIndex}
                    color={color}
                    isShuffled={isShuffled}
                    onShuffle={handleShuffle}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onCreateCard={() => openFlashcardCreator(selectedNode, slug)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      {/* ── Edit modal ────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {editingCard && (
          <EditModal
            card={editingCard}
            front={editFront}
            back={editBack}
            color={color}
            onFrontChange={setEditFront}
            onBackChange={setEditBack}
            onSave={handleEditSave}
            onClose={() => setEditingCard(null)}
            isPending={updateMutation.isPending}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── EmptyPicker ──────────────────────────────────────────────────────────────
function EmptyPicker({ color }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-5"
      style={{
        background:
          "linear-gradient(160deg, rgba(15,32,64,0.4) 0%, rgba(6,14,26,0.6) 100%)",
        border: `1px solid ${color}12`,
        clipPath: "polygon(24px 0, 100% 0, 100% 100%, 0 100%, 0 24px)",
        minHeight: 380,
        padding: "48px 32px",
      }}
    >
      <div
        className="w-16 h-16 flex items-center justify-center"
        style={{
          background: `${color}0E`,
          border: `1px solid ${color}22`,
          clipPath: "polygon(0 0, 80% 0, 100% 20%, 100% 100%, 20% 100%, 0 80%)",
        }}
      >
        <BookOpen className="w-7 h-7" style={{ color: `${color}45` }} />
      </div>

      <div className="text-center">
        <p className="font-display text-cream/25 text-xl font-bold">Select a Topic</p>
        <p className="font-mono text-xs text-cream/15 mt-2 max-w-xs mx-auto leading-relaxed">
          Pick any topic on the left to start reviewing its flashcards, including cards
          from all child topics.
        </p>
      </div>

      <div className="flex items-center gap-3">
        {["←", "→"].map((k) => (
          <div key={k} className="flex items-center gap-2">
            <kbd
              className="font-mono text-[10px] px-2 py-1"
              style={{
                background: `${color}08`,
                border: `1px solid ${color}18`,
                color: `${color}45`,
                borderRadius: 3,
              }}
            >
              {k}
            </kbd>
            {k === "←" && (
              <span className="font-mono text-[10px] text-cream/15">navigate cards</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── EmptyCards ───────────────────────────────────────────────────────────────
function EmptyCards({ color, nodeTitle, onCreate }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-5"
      style={{
        background:
          "linear-gradient(160deg, rgba(15,32,64,0.4) 0%, rgba(6,14,26,0.6) 100%)",
        border: `1px solid ${color}12`,
        clipPath: "polygon(24px 0, 100% 0, 100% 100%, 0 100%, 0 24px)",
        minHeight: 380,
        padding: "48px 32px",
      }}
    >
      <div
        className="w-16 h-16 flex items-center justify-center"
        style={{
          background: `${color}0E`,
          border: `1px solid ${color}22`,
          clipPath: "polygon(0 0, 80% 0, 100% 20%, 100% 100%, 20% 100%, 0 80%)",
        }}
      >
        <Layers className="w-7 h-7" style={{ color: `${color}45` }} />
      </div>

      <div className="text-center">
        <p className="font-display text-cream/25 text-xl font-bold">No Cards Yet</p>
        {nodeTitle && (
          <p className="font-mono text-xs mt-1.5" style={{ color: `${color}40` }}>
            "{nodeTitle}"
          </p>
        )}
        <p className="font-mono text-xs text-cream/15 mt-2 max-w-xs mx-auto leading-relaxed">
          Cards from child topics are included automatically — add the first one to get
          started.
        </p>
      </div>

      <button
        onClick={onCreate}
        className="flex items-center gap-2 font-mono text-xs px-5 py-2.5 transition-all"
        style={{
          background: `${color}12`,
          border: `1px solid ${color}35`,
          color,
          clipPath:
            "polygon(0 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 0 100%)",
          paddingRight: 20,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = `${color}20`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = `${color}12`;
        }}
      >
        <Plus className="w-3.5 h-3.5" />
        Create First Card
      </button>
    </div>
  );
}

// ─── StudyArea ────────────────────────────────────────────────────────────────
function StudyArea({
  cards,
  currentIndex,
  setCurrentIndex,
  color,
  isShuffled,
  onShuffle,
  onEdit,
  onDelete,
  onCreateCard,
}) {
  const currentCard = cards[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === cards.length - 1;

  return (
    <div className="flex flex-col gap-5">
      {/* Controls */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        {/* Progress bar */}
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs" style={{ color: `${color}55` }}>
            {currentIndex + 1} / {cards.length}
          </span>
          <div
            className="w-28 h-1 rounded-full overflow-hidden"
            style={{ background: "rgba(255,255,255,0.05)" }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{ background: color }}
              animate={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onShuffle}
            className="flex items-center gap-1.5 font-mono text-[10px] px-3 py-1.5 rounded transition-all"
            style={{
              background: isShuffled ? `${color}18` : "rgba(255,255,255,0.03)",
              border: `1px solid ${isShuffled ? color + "40" : "rgba(255,255,255,0.07)"}`,
              color: isShuffled ? color : "rgba(245,240,232,0.3)",
            }}
          >
            <Shuffle className="w-3 h-3" />
            Shuffle
          </button>

          {/* <button
            onClick={onCreateCard}
            className="flex items-center gap-1.5 font-mono text-[10px] px-3 py-1.5 rounded transition-all"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.07)",
              color: "rgba(245,240,232,0.3)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = color;
              e.currentTarget.style.borderColor = `${color}30`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "rgba(245,240,232,0.3)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
            }}
          >
            <Plus className="w-3 h-3" />
            Add Card
          </button> */}
        </div>
      </div>

      {/* Card */}
      <div className="max-w-4xl mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentCard?._id}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.18 }}
          >
            <FlashCard
              card={currentCard}
              color={color}
              autoReset
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </motion.div>
        </AnimatePresence>
      </div>
      {/* Navigation */}
      <div className="flex items-center justify-center gap-3 flex-wrap">
        <button
          onClick={() => setCurrentIndex((i) => Math.max(i - 1, 0))}
          disabled={isFirst}
          className="flex items-center gap-1.5 font-mono text-xs px-5 py-2.5 transition-all"
          style={{
            background: isFirst ? "rgba(255,255,255,0.02)" : "rgba(255,255,255,0.04)",
            border: `1px solid ${isFirst ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.1)"}`,
            color: isFirst ? "rgba(245,240,232,0.1)" : "rgba(245,240,232,0.5)",
            clipPath: "polygon(8px 0, 100% 0, 100% 100%, 0 100%, 0 50%)",
            paddingLeft: 18,
            cursor: isFirst ? "not-allowed" : "pointer",
          }}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Prev
        </button>

        {/* Dot / number indicators */}
        {cards.length <= 12 ? (
          <div className="flex items-center gap-1">
            {cards.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className="transition-all rounded-full"
                style={{
                  width: i === currentIndex ? 20 : 6,
                  height: 6,
                  background: i === currentIndex ? color : `${color}25`,
                }}
              />
            ))}
          </div>
        ) : (
          <span className="font-mono text-xs" style={{ color: `${color}45` }}>
            {currentIndex + 1} / {cards.length}
          </span>
        )}

        <button
          onClick={() => setCurrentIndex((i) => Math.min(i + 1, cards.length - 1))}
          disabled={isLast}
          className="flex items-center gap-1.5 font-mono text-xs px-5 py-2.5 transition-all"
          style={{
            background: isLast ? "rgba(255,255,255,0.02)" : `${color}0D`,
            border: `1px solid ${isLast ? "rgba(255,255,255,0.04)" : color + "30"}`,
            color: isLast ? "rgba(245,240,232,0.1)" : color,
            clipPath:
              "polygon(0 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 0 100%)",
            paddingRight: 18,
            cursor: isLast ? "not-allowed" : "pointer",
          }}
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* End-of-deck */}
      <AnimatePresence>
        {isLast && cards.length > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <p className="font-mono text-xs" style={{ color: `${color}50` }}>
              ✓ End of deck — {cards.length} cards reviewed
            </p>
            <button
              onClick={() => setCurrentIndex(0)}
              className="font-mono text-[10px] mt-1 transition-colors"
              style={{ color: `${color}35` }}
              onMouseEnter={(e) => (e.currentTarget.style.color = color)}
              onMouseLeave={(e) => (e.currentTarget.style.color = `${color}35`)}
            >
              Start over
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── EditModal ────────────────────────────────────────────────────────────────
function EditModal({
  front,
  back,
  color,
  onFrontChange,
  onBackChange,
  onSave,
  onClose,
  isPending,
}) {
  const canSave = front.trim().length > 0 && back.trim().length > 0;

  useEffect(() => {
    const h = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <>
      <motion.div
        className="fixed inset-0 z-50"
        style={{ background: "rgba(3,8,18,0.82)", backdropFilter: "blur(6px)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <motion.div
          className="pointer-events-auto w-full max-w-md"
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="relative p-6"
            style={{
              background:
                "linear-gradient(160deg, rgba(12,26,54,0.98) 0%, rgba(5,11,22,0.99) 100%)",
              border: `1px solid ${color}25`,
              clipPath:
                "polygon(0 0, calc(100% - 28px) 0, 100% 28px, 100% 100%, 28px 100%, 0 calc(100% - 28px))",
            }}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-cream text-base font-bold">Edit Card</h3>
              <button
                onClick={onClose}
                className="text-cream/20 hover:text-cream/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {[
              { label: "Front — Term", value: front, onChange: onFrontChange, rows: 2 },
              {
                label: "Back — Definition",
                value: back,
                onChange: onBackChange,
                rows: 3,
              },
            ].map(({ label, value, onChange, rows }) => (
              <div key={label} className="mb-4">
                <label className="block font-mono text-[10px] uppercase tracking-[0.25em] text-cream/30 mb-1.5">
                  {label}
                </label>
                <textarea
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  rows={rows}
                  className="w-full px-3 py-2.5 font-serif text-sm text-cream/80 placeholder-cream/20 resize-none focus:outline-none rounded"
                  style={{
                    background: "rgba(6,14,26,0.7)",
                    border: `1px solid ${value ? color + "35" : "rgba(255,255,255,0.08)"}`,
                    caretColor: color,
                  }}
                  onFocus={(e) => (e.target.style.borderColor = `${color}50`)}
                  onBlur={(e) =>
                    (e.target.style.borderColor = value
                      ? `${color}35`
                      : "rgba(255,255,255,0.08)")
                  }
                />
              </div>
            ))}

            <div className="flex items-center justify-end gap-2 mt-5">
              <button
                onClick={onClose}
                className="font-mono text-xs px-4 py-2 text-cream/30 hover:text-cream/60 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={onSave}
                disabled={!canSave || isPending}
                className="flex items-center gap-1.5 font-mono text-xs px-5 py-2 transition-all"
                style={{
                  background: canSave ? `${color}18` : "rgba(255,255,255,0.03)",
                  border: `1px solid ${canSave ? color + "40" : "rgba(255,255,255,0.07)"}`,
                  color: canSave ? color : "rgba(245,240,232,0.2)",
                  clipPath:
                    "polygon(0 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 0 100%)",
                  paddingRight: 18,
                  cursor: canSave ? "pointer" : "not-allowed",
                }}
              >
                <Check className="w-3.5 h-3.5" />
                {isPending ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}
