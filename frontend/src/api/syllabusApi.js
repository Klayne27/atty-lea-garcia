const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:5001/api";

// ─── Helpers ──────────────────────────────────────────────────────────────────
async function req(path, options = {}) {
  const res = await fetch(`${BASE}/syllabus${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

// ─── Subjects ─────────────────────────────────────────────────────────────────
/** Returns all 6 subjects with aggregated completion stats. */
export const fetchSubjects = () => req("/subjects");

/** Returns flat node list + subject meta for one subject slug. */
export const fetchSubjectTree = (slug) => req(`/subjects/${slug}/tree`);

// ─── Search ───────────────────────────────────────────────────────────────────
/** Full-text search. subject is an optional slug filter. */
export const fetchSearch = (q, subject) => {
  const params = new URLSearchParams({ q });
  if (subject) params.set("subject", subject);
  return req(`/search?${params}`);
};

// ─── Mutations ────────────────────────────────────────────────────────────────
/** Toggle a node's completion. Returns { updatedIds, completed }. */
export const patchToggleNode = (nodeId) =>
  req(`/nodes/${nodeId}/toggle`, { method: "PATCH" });

/** Reset all nodes in a subject to incomplete. */
export const patchResetSubject = (subjectId) =>
  req(`/subjects/${subjectId}/reset`, { method: "PATCH" });

/** Auto-save notes for a node. */
export const patchNotes = (nodeId, notes) =>
  req(`/nodes/${nodeId}/notes`, {
    method: "PATCH",
    body: JSON.stringify({ notes }),
  });
