import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  createFlashcard,
  fetchCardsForNode,
  fetchCardCount,
  fetchCardsBySubject,
  updateFlashcard,
  deleteFlashcard,
} from "../api/flashcardApi";

// ─── Query keys ───────────────────────────────────────────────────────────────
export const FC_KEYS = {
  forNode: (nodeId) => ["flashcards", "node", nodeId],
  count: (nodeId) => ["flashcards", "count", nodeId],
  forSubject: (subjectId) => ["flashcards", "subject", subjectId],
};

// ─── Pure helper (no network) ─────────────────────────────────────────────────
/**
 * getCardsForNode
 *
 * Filters a pre-fetched card array on the CLIENT side.
 * Useful when you already have all cards in memory (e.g. from a subject-level
 * fetch) and want to slice them per-node without extra round-trips.
 *
 * Logic mirrors the backend query exactly:
 *   1. Cards directly linked to targetNodeId
 *   2. Cards whose `path` array contains targetNodeId
 *      (those cards belong to DESCENDANTS of the target — they "inherit upward")
 *
 * @param {string}   targetNodeId
 * @param {object[]} allCards       — full card array (from fetchCardsBySubject)
 * @returns {object[]}
 */
export function getCardsForNode(targetNodeId, allCards) {
  const target = targetNodeId.toString();
  return allCards.filter(
    (card) =>
      card.nodeId?.toString() === target ||
      (card.path ?? []).some((p) => p.toString() === target),
  );
}

// ─── useCardsForNode ──────────────────────────────────────────────────────────
/** Full card list for a topic + all its descendants. Cached 60s. */
export function useCardsForNode(nodeId) {
  return useQuery({
    queryKey: FC_KEYS.forNode(nodeId),
    queryFn: () => fetchCardsForNode(nodeId),
    staleTime: 60_000,
    enabled: !!nodeId,
    select: (data) => data.cards ?? [],
  });
}

// ─── useCardCount ─────────────────────────────────────────────────────────────
/** Lightweight count badge — doesn't fetch card content. */
export function useCardCount(nodeId) {
  return useQuery({
    queryKey: FC_KEYS.count(nodeId),
    queryFn: () => fetchCardCount(nodeId),
    staleTime: 60_000,
    enabled: !!nodeId,
    select: (data) => data.cards ?? [],
  });
}

// ─── useCardsBySubject ────────────────────────────────────────────────────────
export function useCardsBySubject(subjectId) {
  return useQuery({
    queryKey: FC_KEYS.forSubject(subjectId),
    queryFn: () => fetchCardsBySubject(subjectId),
    staleTime: 60_000,
    enabled: !!subjectId,
    select: (data) => data.cards ?? [],
  });
}

// ─── useCreateFlashcard ───────────────────────────────────────────────────────
export function useCreateFlashcard() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: createFlashcard,
    onSuccess: (data) => {
      const card = data.card;
      // Invalidate every node in the card's path so counts refresh automatically
      const affectedNodes = [card.nodeId, ...(card.path ?? [])].map(String);
      affectedNodes.forEach((nodeId) => {
        qc.invalidateQueries({ queryKey: FC_KEYS.forNode(nodeId) });
        qc.invalidateQueries({ queryKey: FC_KEYS.count(nodeId) });
      });
      qc.invalidateQueries({ queryKey: FC_KEYS.forSubject(card.subjectId?.toString()) });
      toast.success("Flashcard created.");
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });
}

// ─── useUpdateFlashcard ───────────────────────────────────────────────────────
export function useUpdateFlashcard() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, front, back }) => updateFlashcard(id, { front, back }),
    onSuccess: (_data, { nodeId, path = [], subjectId }) => {
      [nodeId, ...path].map(String).forEach((nid) => {
        qc.invalidateQueries({ queryKey: FC_KEYS.forNode(nid) });
      });
      if (subjectId) qc.invalidateQueries({ queryKey: FC_KEYS.forSubject(subjectId) });
      toast.success("Card updated.");
    },
    onError: (err) => toast.error(`Update failed: ${err.message}`),
  });
}

// ─── useDeleteFlashcard ───────────────────────────────────────────────────────
export function useDeleteFlashcard() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id }) => deleteFlashcard(id),
    onSuccess: (_data, { nodeId, path = [], subjectId }) => {
      [nodeId, ...path].map(String).forEach((nid) => {
        qc.invalidateQueries({ queryKey: FC_KEYS.forNode(nid) });
        qc.invalidateQueries({ queryKey: FC_KEYS.count(nid) });
      });
      if (subjectId) qc.invalidateQueries({ queryKey: FC_KEYS.forSubject(subjectId) });
      toast.success("Card deleted.");
    },
    onError: (err) => toast.error(`Delete failed: ${err.message}`),
  });
}
