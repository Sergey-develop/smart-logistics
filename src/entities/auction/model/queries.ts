import { queryOptions, useQuery } from "@tanstack/react-query";
import { auctionApi } from "../api/auction-api";
import { auctionQueryKeys } from "./query-keys";
import type { AuctionListRequest } from "./types";

export function auctionListQueryOptions(request: AuctionListRequest) {
  return queryOptions({
    queryKey: auctionQueryKeys.list(request),
    queryFn: () => auctionApi.list(request),
    placeholderData: (previousData) => previousData,
  });
}

export function auctionDetailQueryOptions(auctionUuid: string) {
  return queryOptions({
    queryKey: auctionQueryKeys.detail(auctionUuid),
    queryFn: () => auctionApi.getByUuid(auctionUuid),
  });
}

export function useAuctionListQuery(request: AuctionListRequest) {
  return useQuery(auctionListQueryOptions(request));
}

export function useAuctionDetailQuery(auctionUuid: string) {
  return useQuery(auctionDetailQueryOptions(auctionUuid));
}
