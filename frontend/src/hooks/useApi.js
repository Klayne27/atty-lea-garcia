import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUIStore } from "../store/store";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const fetcher = async (url, options = {}) => {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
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
