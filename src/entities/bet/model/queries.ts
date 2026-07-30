import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { betApi } from "../api/bet-api";
import { betQueryKeys } from "./query-keys";
import { auctionQueryKeys } from "@/entities/auction/model/query-keys";
import type { SetBetRequest } from "./types";

export function betListQueryOptions(auctionUuid: string, all?: boolean) {
  return queryOptions({
    queryKey: betQueryKeys.list(auctionUuid, all),
    queryFn: () => betApi.list(auctionUuid, all),
    enabled: Boolean(auctionUuid),
  });
}

export function useBetListQuery(auctionUuid: string, all?: boolean) {
  return useQuery(betListQueryOptions(auctionUuid, all));
}

export function useSetBetMutation(auctionUuid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SetBetRequest) => betApi.setBet(auctionUuid, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: auctionQueryKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: auctionQueryKeys.detail(auctionUuid) }),
        queryClient.invalidateQueries({ queryKey: betQueryKeys.lists() }),
      ]);
    },
  });
}
