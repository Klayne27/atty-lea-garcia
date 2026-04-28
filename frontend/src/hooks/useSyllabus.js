import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  fetchSubjects,
  fetchSubjectTree,
  fetchSearch,
  patchToggleNode,
  patchResetSubject,
  patchNotes,
} from "../api/syllabusApi";

// ─── Query keys ───────────────────────────────────────────────────────────────
export const QUERY_KEYS = {
  subjects: ["syllabus", "subjects"],
  tree: (slug) => ["syllabus", "tree", slug],
  search: (q, subject) => ["syllabus", "search", q, subject ?? "all"],
};

// ─── useSubjects ──────────────────────────────────────────────────────────────
/** All 6 subjects with completion stats. Cached 30s. */
export function useSubjects() {
  return useQuery({
    queryKey: QUERY_KEYS.subjects,
    queryFn: fetchSubjects,
    staleTime: 30_000,
    select: (data) => data.subjects,
  });
}

// ─── useSubjectTree ───────────────────────────────────────────────────────────
/** Full flat node list for one subject. Cached 60s. */
export function useSubjectTree(slug) {
  return useQuery({
    queryKey: QUERY_KEYS.tree(slug),
    queryFn: () => fetchSubjectTree(slug),
    staleTime: 60_000,
    enabled: !!slug,
  });
}

// ─── useSearch ────────────────────────────────────────────────────────────────
/** Full-text search — only fires when q.length >= 2. */
export function useSearch(q, subject) {
  return useQuery({
    queryKey: QUERY_KEYS.search(q, subject),
    queryFn: () => fetchSearch(q, subject),
    staleTime: 30_000,
    enabled: typeof q === "string" && q.trim().length >= 2,
    select: (data) => data.nodes,
  });
}

// ─── Optimistic bubble-up helper ─────────────────────────────────────────────
/**
 * Given a flat node list and a Set of IDs we're about to mark complete,
 * walks UP the ancestor chain and auto-completes any parent whose every
 * direct child is now done. Mirrors the server's bubble-up logic exactly.
 *
 * Returns an augmented Set of all IDs that should end up completed.
 */
function bubbleUpCompletions(nodes, completedSet) {
  // Build parentId → [childId, …] map for O(1) lookup
  const childrenOf = new Map();
  for (const node of nodes) {
    const pid = node.parentId?.toString();
    if (!pid) continue;
    if (!childrenOf.has(pid)) childrenOf.set(pid, []);
    childrenOf.get(pid).push(node._id.toString());
  }
 
  // Keep iterating until no new ancestors get auto-completed in a pass.
  // This handles deep chains (great-grandparent, etc.) automatically.
  let changed = true;
  while (changed) {
    changed = false;
    for (const [parentId, childIds] of childrenOf.entries()) {
      if (completedSet.has(parentId)) continue; // already resolved
      const allDone = childIds.every(
        (cid) => completedSet.has(cid) || nodes.find((n) => n._id.toString() === cid)?.completed
      );
      if (allDone && childIds.length > 0) {
        completedSet.add(parentId);
        changed = true;
      }
    }
  }
 
  return completedSet;
}
 
// ─── useToggleNode ────────────────────────────────────────────────────────────
export function useToggleNode() {
  const queryClient = useQueryClient();
 
  return useMutation({
    mutationFn: ({ nodeId }) => patchToggleNode(nodeId),
 
    // ── Optimistic update ──────────────────────────────────────────────────────
    onMutate: async ({ nodeId, subjectSlug }) => {
      const key = QUERY_KEYS.tree(subjectSlug);
      await queryClient.cancelQueries({ queryKey: key });
      const snapshot = queryClient.getQueryData(key);
 
      queryClient.setQueryData(key, (old) => {
        if (!old) return old;
        const nodes = old.nodes;
        const clicked = nodes.find((n) => n._id.toString() === nodeId);
        if (!clicked) return old;
 
        const newCompleted = !clicked.completed;
 
        if (newCompleted) {
          // IDs we're marking complete: the node + all its descendants
          const completing = new Set([nodeId]);
          for (const n of nodes) {
            if ((n.path ?? []).some((p) => p.toString() === nodeId)) {
              completing.add(n._id.toString());
            }
          }
 
          // Bubble up: auto-complete parents whose every child is done
          bubbleUpCompletions(nodes, completing);
 
          return {
            ...old,
            nodes: nodes.map((n) =>
              completing.has(n._id.toString()) ? { ...n, completed: true } : n
            ),
          };
        } else {
          // Unchecking: clear node + descendants + all ancestors
          const uncompleting = new Set([nodeId]);
 
          // Descendants
          for (const n of nodes) {
            if ((n.path ?? []).some((p) => p.toString() === nodeId)) {
              uncompleting.add(n._id.toString());
            }
          }
 
          // Ancestors (full path of the clicked node)
          for (const pid of (clicked.path ?? [])) {
            uncompleting.add(pid.toString());
          }
 
          return {
            ...old,
            nodes: nodes.map((n) =>
              uncompleting.has(n._id.toString()) ? { ...n, completed: false } : n
            ),
          };
        }
      });
 
      return { snapshot, key };
    },
 
    // ── Reconcile with authoritative server response ───────────────────────────
    // The server returns the definitive list of affected IDs and the final
    // completed state. We apply it surgically so bubble-up ancestors that the
    // optimistic pass may have missed are also reflected.
    onSuccess: (data, { subjectSlug }) => {
      const key = QUERY_KEYS.tree(subjectSlug);
      const updatedSet = new Set(data.updatedIds.map(String));
 
      queryClient.setQueryData(key, (old) => {
        if (!old) return old;
        return {
          ...old,
          nodes: old.nodes.map((n) => {
            if (!updatedSet.has(n._id.toString())) return n;
            return {
              ...n,
              completed: data.completed,
              completedAt: data.completed ? new Date().toISOString() : null,
            };
          }),
        };
      });
 
      // Refresh summary stats badge
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.subjects });
    },
 
    // ── Rollback on error ──────────────────────────────────────────────────────
    onError: (err, _vars, ctx) => {
      if (ctx?.key && ctx?.snapshot) {
        queryClient.setQueryData(ctx.key, ctx.snapshot);
      }
      toast.error(`Failed to update: ${err.message}`);
    },
  });
}
 
// ─── useResetSubject ──────────────────────────────────────────────────────────
export function useResetSubject() {
  const queryClient = useQueryClient();
 
  return useMutation({
    mutationFn: ({ subjectId }) => patchResetSubject(subjectId),
    onSuccess: (_data, { subjectSlug }) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tree(subjectSlug) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.subjects });
      toast.success("Subject reset — fresh start, Counselor.");
    },
    onError: (err) => toast.error(`Reset failed: ${err.message}`),
  });
}
 
// ─── useUpdateNotes ───────────────────────────────────────────────────────────
export function useUpdateNotes() {
  const queryClient = useQueryClient();
 
  return useMutation({
    mutationFn: ({ nodeId, notes }) => patchNotes(nodeId, notes),
 
    onMutate: async ({ nodeId, notes, subjectSlug }) => {
      const key = QUERY_KEYS.tree(subjectSlug);
      await queryClient.cancelQueries({ queryKey: key });
      const snapshot = queryClient.getQueryData(key);
 
      queryClient.setQueryData(key, (old) => {
        if (!old) return old;
        return {
          ...old,
          nodes: old.nodes.map((n) => (n._id === nodeId ? { ...n, notes } : n)),
        };
      });
 
      return { snapshot, key };
    },
 
    onError: (err, _vars, ctx) => {
      if (ctx?.key && ctx?.snapshot) {
        queryClient.setQueryData(ctx.key, ctx.snapshot);
      }
      toast.error("Notes failed to save.");
    },
  });
}