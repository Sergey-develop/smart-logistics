import { httpClient } from "@/shared/api/http-client";
import type { AuctionListRequest, AuctionListResponseBase, AuctionShowResponse } from "../model/types";

export const auctionApi = {
  list(request: AuctionListRequest): Promise<AuctionListResponseBase> {
    return httpClient.post<AuctionListResponseBase>("/auctions/list", request);
  },
  getByUuid(auctionUuid: string): Promise<AuctionShowResponse> {
    return httpClient.get<AuctionShowResponse>(`/auctions/${auctionUuid}`);
  },
};
