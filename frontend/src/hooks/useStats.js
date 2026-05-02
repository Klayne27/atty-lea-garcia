import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "./fetcher";

export const useStats = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: () => fetcher("/stats"),
    select: (data) => data.stats,
    staleTime: 10000,
  });
  return { stats };
};
export const useGrantForgiveness = () => {
  const qc = useQueryClient();
  const { mutateAsync: grantForgivenessMutation, isPending: isGrantingForgiveness } =
    useMutation({
      mutationFn: () => fetcher("/stats/forgiveness", { method: "POST" }),
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["stats"] });
      },
    });

  return { grantForgivenessMutation, isGrantingForgiveness };
};
