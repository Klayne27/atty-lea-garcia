import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCoffeeStore } from "../store/store";
import { fetcher } from "./fetcher";

export const useClaimCoffee = () => {
  const qc = useQueryClient();
  const setTotalCredits = useCoffeeStore((s) => s.setTotalCredits);

  const { mutateAsync: claimCoffee, isPending: isClaiming } = useMutation({
    mutationFn: ({ label, emoji }) =>
      fetcher("/coffee/claim", {
        method: "POST",
        body: { label, emoji },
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
    },
  });

  return { claimCoffee, isClaiming };
};

export const useUpdateCoffeeCredits = () => {
  const qc = useQueryClient();
  const { mutateAsync: updateCoffeeCredits } = useMutation({
    mutationFn: (credits) => fetcher("/coffee", { method: "PATCH", body: { credits } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stats"] }),
  });

  return { updateCoffeeCredits };
};

export const useUpdateClaimNotes = () => {
  const qc = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: ({ claimId, notes }) =>
      fetcher(`/coffee/claim/${claimId}/notes`, {
        method: "PATCH",
        body: { notes },
      }),
    // Optimistic patch — update the stats cache immediately so the UI
    // doesn't flicker while waiting for the server.
    onMutate: async ({ claimId, notes }) => {
      await qc.cancelQueries({ queryKey: ["stats"] });
      const prev = qc.getQueryData(["stats"]);

      qc.setQueryData(["stats"], (old) => {
        if (!old?.coffeeClaimHistory) return old;
        return {
          ...old,
          coffeeClaimHistory: old.coffeeClaimHistory.map((c) =>
            c.id === claimId ? { ...c, notes } : c,
          ),
        };
      });

      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(["stats"], ctx.prev);
    },
    // No need to invalidate on success — optimistic update is sufficient.
  });

  return { mutate, isPending };
};