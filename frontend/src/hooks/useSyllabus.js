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

// ─── useToggleNode ────────────────────────────────────────────────────────────
/**
 * Optimistic toggle with full cascade.
 * Pass { nodeId, subjectSlug } to mutate().
 */
export function useToggleNode() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ nodeId }) => patchToggleNode(nodeId),

    // ── Optimistic update ──
    onMutate: async ({ nodeId, subjectSlug }) => {
      const key = QUERY_KEYS.tree(subjectSlug);
      await queryClient.cancelQueries({ queryKey: key });
      const snapshot = queryClient.getQueryData(key);

      queryClient.setQueryData(key, (old) => {
        if (!old) return old;
        const clickedNode = old.nodes.find((n) => n._id === nodeId);
        if (!clickedNode) return old;

        const newCompleted = !clickedNode.completed;

        const updated = old.nodes.map((n) => {
          // The clicked node itself
          if (n._id === nodeId) return { ...n, completed: newCompleted };

          const pathStrings = (n.path ?? []).map((p) => p.toString());
          const ancestorIds = (clickedNode.path ?? []).map((p) => p.toString());

          if (newCompleted) {
            // Mark descendants complete
            if (pathStrings.includes(nodeId)) return { ...n, completed: true };
          } else {
            // Unmark ancestors + descendants
            if (ancestorIds.includes(n._id)) return { ...n, completed: false };
            if (pathStrings.includes(nodeId)) return { ...n, completed: false };
          }

          return n;
        });

        return { ...old, nodes: updated };
      });

      return { snapshot, key };
    },

    // ── On server success — apply authoritative cascade ──
    onSuccess: (data, { subjectSlug }) => {
      const key = QUERY_KEYS.tree(subjectSlug);
      const updatedSet = new Set(data.updatedIds.map(String));

      queryClient.setQueryData(key, (old) => {
        if (!old) return old;
        return {
          ...old,
          nodes: old.nodes.map((n) =>
            updatedSet.has(n._id.toString())
              ? {
                  ...n,
                  completed: data.completed,
                  completedAt: data.completed ? new Date().toISOString() : null,
                }
              : n,
          ),
        };
      });

      // Refresh summary stats
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.subjects });
    },

    // ── Rollback on error ──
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
      // Invalidate tree so it refetches
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tree(subjectSlug) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.subjects });
      toast.success("Subject reset — fresh start, Counselor.");
    },
    onError: (err) => toast.error(`Reset failed: ${err.message}`),
  });
}

// ─── useUpdateNotes ───────────────────────────────────────────────────────────
/** Fire-and-forget notes update. Debounce in the component. */
export function useUpdateNotes() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ nodeId, notes }) => patchNotes(nodeId, notes),

    // Optimistic update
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
