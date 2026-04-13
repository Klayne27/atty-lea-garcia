import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUIStore, useCoffeeStore } from "../store/store";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const fetcher = async (url, options = {}) => {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    // Surface the server error message when available
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `API error: ${res.status}`);
  }
  return res.json();
};

// ─── Docket ────────────────────────────────────────────────────────────────────
export const useDocket = () =>
  useQuery({
    queryKey: ["docket"],
    queryFn: () => fetcher("/docket"),
    select: (data) => data.docket,
    staleTime: 30000,
  });

export const useAddDocketItem = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ title, priority }) =>
      fetcher("/docket", { method: "POST", body: JSON.stringify({ title, priority }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["docket"] }),
  });
};

export const useToggleDocketItem = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => fetcher(`/docket/${id}`, { method: "PATCH" }),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["docket"] });
      const prev = qc.getQueryData(["docket"]);
      qc.setQueryData(["docket"], (old) => ({
        ...old,
        docket: old?.docket?.map((item) =>
          item.id === id ? { ...item, completed: !item.completed } : item,
        ),
      }));
      return { prev };
    },
    onError: (_, __, ctx) => qc.setQueryData(["docket"], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["docket"] }),
  });
};

export const useDeleteDocketItem = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => fetcher(`/docket/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["docket"] }),
  });
};

// ─── Stats ─────────────────────────────────────────────────────────────────────
export const useStats = () =>
  useQuery({
    queryKey: ["stats"],
    queryFn: () => fetcher("/stats"),
    select: (data) => data.stats,
    staleTime: 10000,
  });

export const useUpdateCoffeeCredits = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (credits) =>
      fetcher("/stats/coffee", { method: "PATCH", body: JSON.stringify({ credits }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stats"] }),
  });
};

export const useGrantForgiveness = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => fetcher("/stats/forgiveness", { method: "POST" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["stats"] });
      qc.invalidateQueries({ queryKey: ["interactions"] });
    },
  });
};

// ─── Coffee Claim ──────────────────────────────────────────────────────────────
// Calls POST /api/stats/coffee/claim, then:
//   • Syncs the returned coffeeCredits back into the Zustand timer store
//   • Invalidates the ["stats"] cache so the UI reflects the new history
export const useClaimCoffee = () => {
  const qc = useQueryClient();
  const setTotalCredits = useCoffeeStore((s) => s.setTotalCredits);

  return useMutation({
    mutationFn: ({ label, emoji }) =>
      fetcher("/stats/coffee/claim", {
        method: "POST",
        body: JSON.stringify({ label, emoji }),
      }),

    // Optimistic update: immediately deduct from local store so the UI reacts
    // instantly without waiting for the network round-trip.
    onMutate: async ({ label }) => {
      const prev = useCoffeeStore.getState().totalCreditsEarned;
      setTotalCredits(Math.max(0, prev - 10));
      return { prev };
    },

    // If the server rejects the claim (e.g. race condition), roll back.
    onError: (_, __, ctx) => {
      if (ctx?.prev !== undefined) setTotalCredits(ctx.prev);
    },

    // On success, use the authoritative server value (not local math).
    onSuccess: (data) => {
      setTotalCredits(data.coffeeCredits);
      // Refresh the full stats object so claimHistory, claimedCups are fresh
      qc.invalidateQueries({ queryKey: ["stats"] });
      qc.invalidateQueries({ queryKey: ["admin-summary"] });
    },
  });
};

// ─── Interactions ──────────────────────────────────────────────────────────────
export const useLogInteraction = () => {
  const sessionId = useUIStore((s) => s.sessionId);
  return useMutation({
    mutationFn: ({ type, metadata }) =>
      fetcher("/interactions", {
        method: "POST",
        body: JSON.stringify({ type, metadata, sessionId }),
      }),
  });
};

// ─── Admin ─────────────────────────────────────────────────────────────────────
export const useAdminSummary = () =>
  useQuery({
    queryKey: ["admin-summary"],
    queryFn: () => fetcher("/admin/summary"),
    select: (data) => data.summary,
    staleTime: 5000,
  });
