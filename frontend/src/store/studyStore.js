import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * studyStore — owns all study-UI state (nothing sensitive, safe to persist).
 *
 * expandedNodeIds  — Set of node IDs the user has opened in the accordion
 * activeSubjectSlug — last visited subject (for "continue where I left off")
 * searchOpen       — command palette visibility
 * searchQuery      — current search input value
 * highlightNodeId  — scroll-to / pulse-highlight after a search result click
 * subjectFilter    — on SummaryPage, which subjects to show (empty = all)
 */

export const useStudyStore = create(
  persist(
    (set, get) => ({
      // ── Persisted ────────────────────────────────────────────────────────────
      expandedNodeIds: [],
      activeSubjectSlug: null,
      subjectFilter: [], // array of slugs; empty = show all

      // ── Session-only (not persisted) ─────────────────────────────────────────
      searchOpen: false,
      searchQuery: "",
      highlightNodeId: null,

      flashcardCreatorOpen: false,
      flashcardCreatorNode: null,
      flashcardCreatorSubjectSlug: null,

      // ── Actions ───────────────────────────────────────────────────────────────

      /** Toggle a node's expanded state in the tree accordion. */
      toggleExpanded: (nodeId) => {
        const ids = get().expandedNodeIds;
        const has = ids.includes(nodeId);
        set({
          expandedNodeIds: has ? ids.filter((id) => id !== nodeId) : [...ids, nodeId],
        });
      },

      /** Expand all ancestors of a node (used when navigating from search). */
      expandAncestors: (pathIds) => {
        const current = get().expandedNodeIds;
        const merged = [...new Set([...current, ...pathIds.map(String)])];
        set({ expandedNodeIds: merged });
      },

      /** Collapse all nodes (reset the tree). */
      collapseAll: () => set({ expandedNodeIds: [] }),

      /** Expand every node in a flat node list (used for "expand all" button). */
      expandAll: (nodes) => {
        const ids = nodes.map((n) => n._id.toString());
        set({ expandedNodeIds: ids });
      },

      setActiveSubject: (slug) => set({ activeSubjectSlug: slug }),

      // ── Command palette ───────────────────────────────────────────────────────
      openSearch: () => set({ searchOpen: true, searchQuery: "" }),
      closeSearch: () => set({ searchOpen: false, searchQuery: "" }),
      setSearchQuery: (q) => set({ searchQuery: q }),

      // ── Highlight (after navigating from search) ──────────────────────────────
      setHighlight: (nodeId) => {
        set({ highlightNodeId: nodeId });
        // Auto-clear after 3 seconds
        setTimeout(() => set({ highlightNodeId: null }), 3000);
      },
      clearHighlight: () => set({ highlightNodeId: null }),

      // ── Subject filter (SummaryPage filter chips) ─────────────────────────────
      toggleSubjectFilter: (slug) => {
        const current = get().subjectFilter;
        const has = current.includes(slug);
        set({
          subjectFilter: has ? current.filter((s) => s !== slug) : [...current, slug],
        });
      },
      clearSubjectFilter: () => set({ subjectFilter: [] }),

      openFlashcardCreator: (node = null, subjectSlug = null) =>
        set({
          flashcardCreatorOpen: true,
          flashcardCreatorNode: node ?? null,
          flashcardCreatorSubjectSlug: subjectSlug ?? null, // ← add
        }),

      closeFlashcardCreator: () =>
        set({
          flashcardCreatorOpen: false,
          flashcardCreatorNode: null,
          flashcardCreatorSubjectSlug: null, // ← add
        }),
    }),
    {
      name: "atty-cha-study",
      // Only persist UI preferences, not ephemeral search state
      partialize: (state) => ({
        expandedNodeIds: state.expandedNodeIds,
        activeSubjectSlug: state.activeSubjectSlug,
        subjectFilter: state.subjectFilter,
      }),
    },
  ),
);
