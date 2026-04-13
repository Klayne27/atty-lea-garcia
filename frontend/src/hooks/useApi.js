import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUIStore, useCoffeeStore } from "../store/store";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const fetcher = async (url, options = {}) => {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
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
export const useClaimCoffee = () => {
  const qc = useQueryClient();
  const setTotalCredits = useCoffeeStore((s) => s.setTotalCredits);

  return useMutation({
    mutationFn: ({ label, emoji }) =>
      fetcher("/stats/coffee/claim", {
        method: "POST",
        body: JSON.stringify({ label, emoji }),
      }),
    onMutate: async ({ label }) => {
      const prev = useCoffeeStore.getState().totalCreditsEarned;
      setTotalCredits(Math.max(0, prev - 10));
      return { prev };
    },
    onError: (_, __, ctx) => {
      if (ctx?.prev !== undefined) setTotalCredits(ctx.prev);
    },
    onSuccess: (data) => {
      setTotalCredits(data.coffeeCredits);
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

// ─── Amicus Briefs ─────────────────────────────────────────────────────────────

// Fetch all briefs (newest first, as returned by the server)
export const useBriefs = () =>
  useQuery({
    queryKey: ["briefs"],
    queryFn: () => fetcher("/briefs"),
    select: (data) => data.briefs,
    staleTime: 30000,
  });

// File a new brief — optimistically prepends to the list immediately.
export const useAddBrief = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ author, role, text, accent }) =>
      fetcher("/briefs", {
        method: "POST",
        body: JSON.stringify({ author, role, text, accent }),
      }),
 
    onMutate: async (variables) => {
      await qc.cancelQueries({ queryKey: ["briefs"] });
      const prev = qc.getQueryData(["briefs"]); // raw: { success, briefs: [] }
 
      // Build a temporary optimistic brief that looks like a Mongo doc
      const optimistic = {
        _id: `optimistic-${Date.now()}`,
        createdAt: new Date().toISOString(),
        ...variables,
        role: variables.role || "Friend of the Court",
      };
 
      qc.setQueryData(["briefs"], (old) => ({
        ...old,
        briefs: [optimistic, ...(old?.briefs ?? [])],
      }));
 
      return { prev };
    },
 
    // Roll back to the snapshot if the request fails
    onError: (_, __, ctx) => {
      if (ctx?.prev !== undefined) qc.setQueryData(["briefs"], ctx.prev);
    },
 
    // Always re-sync so the optimistic _id is replaced with the real Mongo _id
    onSettled: () => qc.invalidateQueries({ queryKey: ["briefs"] }),
  });
};
 
// Strike a brief from the record — optimistically removes the card instantly.
export const useDeleteBrief = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => fetcher(`/briefs/${id}`, { method: "DELETE" }),
 
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["briefs"] });
      const prev = qc.getQueryData(["briefs"]); // raw: { success, briefs: [] }
 
      // Filter against the raw array nested inside the cache object
      qc.setQueryData(["briefs"], (old) => ({
        ...old,
        briefs: old?.briefs?.filter((b) => b._id !== id) ?? [],
      }));
 
      return { prev };
    },
 
    // ctx is guaranteed to exist now because onMutate no longer throws
    onError: (_, __, ctx) => {
      if (ctx?.prev !== undefined) qc.setQueryData(["briefs"], ctx.prev);
    },
 
    onSettled: () => qc.invalidateQueries({ queryKey: ["briefs"] }),
  });
};