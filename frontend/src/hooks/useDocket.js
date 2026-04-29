import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "./fetcher";

export const useGetDocket = () => {
  const { data: docket, isLoading } = useQuery({
    queryKey: ["docket"],
    queryFn: () => fetcher("/docket"),
    select: (data) => data.docket,
    staleTime: 30000,
  });

  return { docket, isLoading };
};

export const useCreateDocket = () => {
  const qc = useQueryClient();
  const { mutate: createItem, isPending: isCreating } = useMutation({
    mutationFn: ({ title, priority }) =>
      fetcher("/docket", { method: "POST", body: { title, priority } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["docket"] }),
  });

  return { createItem, isCreating };
};

export const useToggleDocket = () => {
  const qc = useQueryClient();
  const { mutate: toggleItem } = useMutation({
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

  return { toggleItem };
};

export const useDeleteDocket = () => {
  const qc = useQueryClient();
  const { mutate: deleteItem } = useMutation({
    mutationFn: (id) => fetcher(`/docket/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["docket"] }),
  });

  return { deleteItem };
};
