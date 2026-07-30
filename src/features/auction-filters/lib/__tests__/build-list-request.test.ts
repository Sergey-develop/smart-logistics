import { describe, expect, it } from "vitest";
import { buildAuctionListRequest } from "../build-list-request";
import { DEFAULT_AUCTIONS_SEARCH } from "../../model/search-schema";

describe("buildAuctionListRequest", () => {
  it("maps only page/per_page when no filters are set", () => {
    const request = buildAuctionListRequest(DEFAULT_AUCTIONS_SEARCH);
    expect(request).toEqual({ page: 1, per_page: 20 });
  });

  it("omits keys for filters that are absent, rather than sending them as null/undefined", () => {
    const request = buildAuctionListRequest({ page: 2, perPage: 10, cargoNum: "00000001059" });
    expect(request).toEqual({ page: 2, per_page: 10, cargo_num: "00000001059" });
    expect(request).not.toHaveProperty("load_city");
    expect(request).not.toHaveProperty("is_available");
  });

  it("renames camelCase UI fields to the snake_case API contract", () => {
    const request = buildAuctionListRequest({
      page: 1,
      perPage: 20,
      loadCity: "Пермь",
      unloadCity: "Москва",
      isAvailable: true,
      isBidder: false,
      priceFrom: 10000,
      priceTo: 50000,
    });

    expect(request.load_city).toBe("Пермь");
    expect(request.unload_city).toBe("Москва");
    expect(request.is_available).toBe(true);
    expect(request.is_bidder).toBe(false);
    expect(request.current_price_from).toBe(10000);
    expect(request.current_price_to).toBe(50000);
  });

  it("converts a plain date-only filter into an ISO datetime with a UTC offset", () => {
    const request = buildAuctionListRequest({ page: 1, perPage: 20, loadDateFrom: "2026-05-26", loadDateTo: "2026-05-27" });

    expect(request.load_date_from).toMatch(/^2026-05-26T00:00:00([+-]\d{2}:\d{2}|Z)$/);
    expect(request.load_date_to).toMatch(/^2026-05-27T23:59:59([+-]\d{2}:\d{2}|Z)$/);
  });

  it("passes through array filters (auc_type, statuses, status) unchanged", () => {
    const request = buildAuctionListRequest({
      page: 1,
      perPage: 20,
      aucType: ["Up", "Down"],
      statuses: [2, 3],
      status: ["Leading"],
    });

    expect(request.auc_type).toEqual(["Up", "Down"]);
    expect(request.statuses).toEqual([2, 3]);
    expect(request.status).toEqual(["Leading"]);
  });

  it("keeps isAvailable=false explicit rather than dropping falsy values", () => {
    const request = buildAuctionListRequest({ page: 1, perPage: 20, isAvailable: false });
    expect(request.is_available).toBe(false);
  });
});
