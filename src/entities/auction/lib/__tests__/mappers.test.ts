import { describe, expect, it } from "vitest";
import { computeAuctionPrimaryAction, mapAuctionListItemToCardViewModel, type AuctionPrimaryActionInput } from "../mappers";
import type { AuctionListItem } from "../../model/types";

function tradingInput(overrides: Partial<AuctionPrimaryActionInput> = {}): AuctionPrimaryActionInput {
  return { can_set_bet: false, is_bidder: false, your: null, ...overrides };
}

describe("computeAuctionPrimaryAction", () => {
  it("offers to make a bet when betting is open and the user has none yet", () => {
    const action = computeAuctionPrimaryAction(tradingInput({ can_set_bet: true }));
    expect(action).toEqual({ kind: "make-bet", label: "Сделать ставку" });
  });

  it("offers to change the bet when betting is open and the user already bid", () => {
    const action = computeAuctionPrimaryAction(tradingInput({ can_set_bet: true, your: { bet: true } }));
    expect(action.kind).toBe("change-bet");
  });

  it("offers to view bets when betting is closed but the user participated", () => {
    const action = computeAuctionPrimaryAction(tradingInput({ can_set_bet: false, is_bidder: true }));
    expect(action.kind).toBe("view-bets");
  });

  it("offers to view bets when betting is closed but the user has an active bet flag even without is_bidder", () => {
    const action = computeAuctionPrimaryAction(tradingInput({ can_set_bet: false, your: { bet: true } }));
    expect(action.kind).toBe("view-bets");
  });

  it("disables the action when betting is closed and the user never participated", () => {
    const action = computeAuctionPrimaryAction(tradingInput());
    expect(action.kind).toBe("disabled");
  });
});

function buildListItem(overrides: Partial<AuctionListItem> = {}): AuctionListItem {
  const base: AuctionListItem = {
    main: {
      id: 1,
      cargo_num: "00000001059",
      cargo_date: "2026-05-04T14:49:09",
      auc_type: "Down",
      order_uid: "550e8400-e29b-41d4-a716-446655440000",
      created_at: "2026-05-25T11:48:20",
      priority_sort: 0,
      is_assembly: false,
      price_per_km: 199,
    },
    organizer: {
      subscriber_id: 98,
      organization_id: 340,
      organization_name: "ЛИМ",
      organization_inn: "7703769184",
      organization_kpp: "770301001",
      is_hide_organization: false,
    },
    route: {
      load: { city: "Пермь", address: "ул. Транспортная 9", date: "2026-05-26T09:00:00", city_gc_id: 59, points_count: 1 },
      unload: { city: "Москва", address: "ул. Складская 1", date: "2026-05-27T09:00:00", city_gc_id: 100, points_count: 1 },
    },
    cargo: {
      name: "Мороженое",
      weight: 1,
      volume: 1,
      body_type: "тентованный",
      truck_count: 1,
      is_cargo: true,
      is_international: null,
      containered: null,
      incoterms: null,
      conics: null,
      belts: null,
      adr: null,
      coupling: null,
      air_pass: null,
      low_loader: null,
      additional_load: null,
      temp_from: null,
      temp_to: null,
      loading_types: { side: false, top: false, rear: false, full: false },
      docs: { tir: false, cmr: false, t1: false, med: false },
      car: null,
    },
    trading: {
      status: "Auction",
      status_mobile: "NotParticipating",
      start_time: "2026-05-26T09:00:00",
      stop_time: "2026-05-26T09:00:00",
      bid_measurement_type: "PerRoute",
      can_set_bet: true,
      allow_counter_bets: true,
      hide_points_address_and_contacts: false,
      direction: null,
      comment: null,
      is_bidder: false,
      is_available: true,
      is_accredited: true,
      is_favorite: false,
      price: { start: 30000, current: 30000, current_no_vat: 25000 },
      your: { bet: false, last_bet: null },
      red_bet_with_vat: false,
      red_bet_no_vat: false,
      is_last_bet_with_vat: null,
    },
    payment: { form: "Безналичная с НДС", currency_code: "643", consignor: null, consignee: null },
  };

  return { ...base, ...overrides };
}

describe("mapAuctionListItemToCardViewModel", () => {
  it("flattens the nested DTO into a flat view model with a resolved primary action", () => {
    const vm = mapAuctionListItemToCardViewModel(buildListItem());

    expect(vm.auctionUuid).toBe("550e8400-e29b-41d4-a716-446655440000");
    expect(vm.loadCity).toBe("Пермь");
    expect(vm.unloadCity).toBe("Москва");
    expect(vm.currentPrice).toBe(30000);
    expect(vm.hasMyBet).toBe(false);
    expect(vm.primaryAction.kind).toBe("make-bet");
  });

  it("reflects a null trading.price as a null current price instead of throwing", () => {
    const vm = mapAuctionListItemToCardViewModel(
      buildListItem({
        trading: {
          ...buildListItem().trading,
          price: null,
        },
      }),
    );
    expect(vm.currentPrice).toBeNull();
  });

  it("surfaces hasMyBet from trading.your.bet", () => {
    const vm = mapAuctionListItemToCardViewModel(
      buildListItem({
        trading: { ...buildListItem().trading, your: { bet: true, last_bet: 28000 }, can_set_bet: true },
      }),
    );
    expect(vm.hasMyBet).toBe(true);
    expect(vm.primaryAction.kind).toBe("change-bet");
  });
});
