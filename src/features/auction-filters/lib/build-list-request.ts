import type { AuctionListRequest } from "@/entities/auction/model/types";
import { dateOnlyToApiDateTime } from "@/shared/lib/date";
import type { AuctionsSearchParams } from "../model/search-schema";

/**
 * Pure translation from URL-facing filter state to the wire-format
 * `AuctionListRequest` the OpenAPI contract expects (dates get a UTC offset,
 * price range fields are renamed, everything absent is simply omitted).
 */
export function buildAuctionListRequest(search: AuctionsSearchParams): AuctionListRequest {
  const request: AuctionListRequest = {
    page: search.page,
    per_page: search.perPage,
  };

  if (search.cargoNum) request.cargo_num = search.cargoNum;
  if (search.aucType?.length) request.auc_type = search.aucType;
  if (search.statuses?.length) request.statuses = search.statuses;
  if (search.status?.length) request.status = search.status;
  if (search.loadCity) request.load_city = search.loadCity;
  if (search.unloadCity) request.unload_city = search.unloadCity;
  if (search.loadDateFrom) request.load_date_from = dateOnlyToApiDateTime(search.loadDateFrom, "start");
  if (search.loadDateTo) request.load_date_to = dateOnlyToApiDateTime(search.loadDateTo, "end");
  if (search.isAvailable !== undefined) request.is_available = search.isAvailable;
  if (search.isBidder !== undefined) request.is_bidder = search.isBidder;
  if (search.priceFrom !== undefined) request.current_price_from = search.priceFrom;
  if (search.priceTo !== undefined) request.current_price_to = search.priceTo;

  return request;
}
