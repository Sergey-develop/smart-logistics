import { describe, expect, it } from "vitest";
import { auctionsSearchSchema } from "../search-schema";

describe("auctionsSearchSchema", () => {
  it("fills in defaults for an empty search", () => {
    const result = auctionsSearchSchema.parse({});
    expect(result).toEqual({ page: 1, perPage: 20 });
  });

  it("falls back to page 1 when page is invalid instead of throwing", () => {
    const result = auctionsSearchSchema.parse({ page: -5 });
    expect(result.page).toBe(1);
  });

  it("falls back to page 1 for a non-numeric page value", () => {
    const result = auctionsSearchSchema.parse({ page: "not-a-number" });
    expect(result.page).toBe(1);
  });

  it("clamps perPage fallback when it exceeds the allowed maximum", () => {
    const result = auctionsSearchSchema.parse({ perPage: 500 });
    expect(result.perPage).toBe(20);
  });

  it("drops an invalid enum value from aucType instead of failing the whole parse", () => {
    const result = auctionsSearchSchema.parse({ aucType: ["NotARealType"] });
    expect(result.aucType).toBeUndefined();
  });

  it("keeps a valid aucType filter", () => {
    const result = auctionsSearchSchema.parse({ aucType: ["Up", "Down"] });
    expect(result.aucType).toEqual(["Up", "Down"]);
  });

  it("rejects a malformed date string via catch fallback", () => {
    const result = auctionsSearchSchema.parse({ loadDateFrom: "26-05-2026" });
    expect(result.loadDateFrom).toBeUndefined();
  });

  it("accepts a well-formed date-only string", () => {
    const result = auctionsSearchSchema.parse({ loadDateFrom: "2026-05-26" });
    expect(result.loadDateFrom).toBe("2026-05-26");
  });

  it("coerces boolean-ish query values", () => {
    const result = auctionsSearchSchema.parse({ isAvailable: true, isBidder: false });
    expect(result.isAvailable).toBe(true);
    expect(result.isBidder).toBe(false);
  });

  it("never throws regardless of garbage input", () => {
    expect(() =>
      auctionsSearchSchema.parse({
        page: {},
        statuses: "oops",
        priceFrom: "abc",
        cargoNum: 12345,
      }),
    ).not.toThrow();
  });
});
