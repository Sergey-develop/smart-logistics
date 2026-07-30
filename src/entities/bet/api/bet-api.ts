import { httpClient } from "@/shared/api/http-client";
import type { BetListResponse, SetBetRequest } from "../model/types";

export const betApi = {
  list(auctionUuid: string, all?: boolean): Promise<BetListResponse> {
    const query = all ? "?all=true" : "";
    return httpClient.get<BetListResponse>(`/auctions/${auctionUuid}/bets${query}`);
  },
  setBet(auctionUuid: string, payload: SetBetRequest): Promise<unknown> {
    return httpClient.post(`/auctions/${auctionUuid}/bets`, payload);
  },
};
