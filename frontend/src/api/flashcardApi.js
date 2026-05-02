// flashcardApi.js
const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:5001/api";

async function req(path, options = {}) {
  const res = await fetch(`${BASE}/flashcards${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

// ── Create ────────────────────────────────────────────────────────────────────
export const createFlashcard = ({ front, back, nodeId, subjectId }) =>
  req("/", {
    method: "POST",
    body: JSON.stringify({ front, back, nodeId, subjectId }),
  });

// ── Cards for a node (+ all descendants) ─────────────────────────────────────
export const fetchCardsForNode = (nodeId) => req(`/for-node/${nodeId}`);

// ── Count only (cheap badge) ──────────────────────────────────────────────────
export const fetchCardCount = (nodeId) => req(`/count-for-node/${nodeId}`);

// ── All cards for a subject ───────────────────────────────────────────────────
export const fetchCardsBySubject = (subjectId) => req(`?subjectId=${subjectId}`);

// ── Update ────────────────────────────────────────────────────────────────────
export const updateFlashcard = (id, { front, back }) =>
  req(`/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ front, back }),
  });

// ── Delete ────────────────────────────────────────────────────────────────────
export const deleteFlashcard = (id) => req(`/${id}`, { method: "DELETE" });
