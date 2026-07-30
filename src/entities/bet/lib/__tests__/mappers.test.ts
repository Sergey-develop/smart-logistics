import { describe, expect, it } from "vitest";
import { countBetParticipants, mapBetItemToViewModel } from "../mappers";
import type { BetItem } from "../../model/types";

function buildBet(overrides: Partial<BetItem> = {}): BetItem {
  return {
    id: 42,
    created_at: "2026-05-25T16:05:00",
    auction_id: 1236,
    subscriber_id: 13,
    contact_name: "Иванов Иван",
    contact_phone: "+79001234567",
    price_with_vat: 30000,
    price_no_vat: 24590.16,
    organization_id: 14,
    organization_inn: "9616244307",
    organization_name: "ООО Перевозчик",
    transporter_comment: null,
    is_rejected: false,
    is_counter: false,
    place: 1,
    is_win: false,
    run_number: 0,
    cancel_reason: "",
    price_info: { price_with_vat: 30000, price_no_vat: 24590.16, payment_type: "Безналичная с НДС", vat_rate: "20" },
    ...overrides,
  };
}

describe("mapBetItemToViewModel", () => {
  it("prefers the organization name over the contact name for the carrier label", () => {
    const vm = mapBetItemToViewModel(buildBet());
    expect(vm.carrierName).toBe("ООО Перевозчик");
  });

  it("falls back to the contact name when organization_name is empty", () => {
    const vm = mapBetItemToViewModel(buildBet({ organization_name: "" }));
    expect(vm.carrierName).toBe("Иванов Иван");
  });

  it("maps is_rejected to isCancelled and keeps the cancel reason", () => {
    const vm = mapBetItemToViewModel(buildBet({ is_rejected: true, cancel_reason: "Заменена новой ставкой" }));
    expect(vm.isCancelled).toBe(true);
    expect(vm.cancelReason).toBe("Заменена новой ставкой");
  });

  it("normalizes an empty cancel_reason string to null", () => {
    const vm = mapBetItemToViewModel(buildBet({ cancel_reason: "" }));
    expect(vm.cancelReason).toBeNull();
  });
});

describe("countBetParticipants", () => {
  it("counts distinct carrier organizations, not raw bet rows", () => {
    const bets = [
      buildBet({ id: 1, organization_id: 14 }),
      buildBet({ id: 2, organization_id: 14 }), // same carrier re-bidding
      buildBet({ id: 3, organization_id: 21 }),
    ];
    expect(countBetParticipants(bets)).toBe(2);
  });

  it("returns 0 for an empty bet list", () => {
    expect(countBetParticipants([])).toBe(0);
  });
});
