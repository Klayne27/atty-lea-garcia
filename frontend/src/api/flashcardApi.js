const BASE = "/api/flashcards";

// ── Create ────────────────────────────────────────────────────────────────────
export async function createFlashcard({ front, back, nodeId, subjectId }) {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ front, back, nodeId, subjectId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message ?? "Failed to create flashcard");
  }
  return res.json(); // { card }
}

// ── Cards for a node (+ all descendants) ─────────────────────────────────────
export async function fetchCardsForNode(nodeId) {
  const res = await fetch(`${BASE}/for-node/${nodeId}`);
  if (!res.ok) throw new Error("Failed to fetch cards");
  return res.json(); // { cards, count }
}

// ── Count only (cheap badge) ──────────────────────────────────────────────────
export async function fetchCardCount(nodeId) {
  const res = await fetch(`${BASE}/count-for-node/${nodeId}`);
  if (!res.ok) throw new Error("Failed to count cards");
  return res.json(); // { count }
}

// ── All cards for a subject ───────────────────────────────────────────────────
export async function fetchCardsBySubject(subjectId) {
  const res = await fetch(`${BASE}?subjectId=${subjectId}`);
  if (!res.ok) throw new Error("Failed to fetch cards");
  return res.json(); // { cards, count }
}

// ── Update ────────────────────────────────────────────────────────────────────
export async function updateFlashcard(id, { front, back }) {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ front, back }),
  });
  if (!res.ok) throw new Error("Failed to update flashcard");
  return res.json();
}

// ── Delete ────────────────────────────────────────────────────────────────────
export async function deleteFlashcard(id) {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete flashcard");
  return res.json();
}
