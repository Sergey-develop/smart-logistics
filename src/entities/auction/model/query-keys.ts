import type { AuctionListRequest } from "./types";

export const auctionQueryKeys = {
  all: ["auctions"] as const,
  lists: () => [...auctionQueryKeys.all, "list"] as const,
  list: (request: AuctionListRequest) => [...auctionQueryKeys.lists(), request] as const,
  details: () => [...auctionQueryKeys.all, "detail"] as const,
  detail: (auctionUuid: string) => [...auctionQueryKeys.details(), auctionUuid] as const,
};
