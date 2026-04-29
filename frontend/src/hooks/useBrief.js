import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "./fetcher";

export const useGetBriefs = () => {
  const { data: briefs, isLoading } = useQuery({
    queryKey: ["briefs"],
    queryFn: () => fetcher("/briefs"),
    select: (data) => data.briefs,
    staleTime: 30000,
  });

  return { briefs, isLoading };
};

export const useCreateBrief = () => {
  const qc = useQueryClient();
  const { mutate: createBrief, isPending: isCreating } = useMutation({
    mutationFn: ({ author, role, text, accent }) =>
      fetcher("/briefs", {
        method: "POST",
        body: { author, role, text, accent },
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

  return { createBrief, isCreating };
};

export const useDeleteBrief = () => {
  const qc = useQueryClient();
  const { mutate: deleteBrief, isPending: isDeleting } = useMutation({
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

  return { deleteBrief, isDeleting };
};
