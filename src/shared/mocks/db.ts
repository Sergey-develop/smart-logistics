import type { AuctionListRequest, AuctionListResponseBase } from "@/entities/auction/model/types";
import type { BetItem, SetBetRequest } from "@/entities/bet/model/types";
import { AUCTION_STATUS_BY_NUMBER } from "@/entities/auction/lib/enums";
import { CURRENT_USER } from "./current-user";
import { MockNotFoundError, MockValidationError } from "./errors";
import {
  computeAvailablePrice,
  computeCanSetBet,
  computeCurrentPrice,
  currentUserActiveBet,
  isCurrentUserBidder,
  recomputePlaces,
  round2,
  computeUserTradingStatus,
} from "./pricing";
import { toAuctionListItem, toAuctionShowResponse } from "./presenters";
import { buildSeedAuctions } from "./seed";
import type { AuctionRecord } from "./types";

const store = new Map<string, AuctionRecord>();

function seedHistoricalBets(record: AuctionRecord, rngSeed: number): void {
  // Deterministic-ish variety without pulling in the whole rng module surface here.
  const seedRoll = ((rngSeed * 9301 + 49297) % 233280) / 233280;
  if (record.trading.status === "Planning") return;

  const carriers = [
    { organization_id: 21, organization_inn: "5027098765", organization_name: "ТрансСервис", contact_name: "Смирнов А.", contact_phone: "+79031112233" },
    { organization_id: 22, organization_inn: "7811234567", organization_name: "СеверЛогистика", contact_name: "Кузнецов Б.", contact_phone: "+79045556677" },
    { organization_id: 23, organization_inn: "6316778899", organization_name: "ЮгТранс", contact_name: "Попов В.", contact_phone: "+79098887766" },
  ];

  const betCount = seedRoll > 0.6 ? 3 : seedRoll > 0.3 ? 1 : 0;
  const base = record.trading.priceStart ?? 100_000;
  const step = record.trading.priceStep ?? 500;
  const ascending = record.aucType === "Down" || record.aucType === "Request";

  for (let i = 0; i < betCount; i++) {
    const carrier = carriers[i % carriers.length]!;
    const offset = step * (i + 1) * (seedRoll > 0.5 ? 1 : 2);
    const price = record.aucType === "FixPrice" ? base : ascending ? Math.max(base - offset, 1000) : base + offset;

    const bet: BetItem = {
      id: record.id * 100 + i + 1,
      created_at: record.trading.startTime,
      auction_id: record.id,
      subscriber_id: 900 + carrier.organization_id,
      contact_name: carrier.contact_name,
      contact_phone: carrier.contact_phone,
      price_with_vat: round2(price),
      price_no_vat: round2(price / (1 + record.trading.vatRate)),
      organization_id: carrier.organization_id,
      organization_inn: carrier.organization_inn,
      organization_name: carrier.organization_name,
      transporter_comment: null,
      is_rejected: seedRoll > 0.9 && i === betCount - 1,
      is_counter: false,
      place: null,
      is_win: false,
      run_number: 0,
      cancel_reason: seedRoll > 0.9 && i === betCount - 1 ? "Отклонена организатором" : "",
      price_info: {
        price_with_vat: round2(price),
        price_no_vat: round2(price / (1 + record.trading.vatRate)),
        payment_type: record.payment.form,
        vat_rate: "20",
      },
    };
    record.bets.push(bet);
  }

  // Occasionally seed the current user's own bet so "already bid" states are visible in the list —
  // deliberately independent of `allowBetting`, so closed/finished auctions the user bid on earlier
  // still surface the "Смотреть ставки" (view-bets) primary action instead of only "change bet".
  if (seedRoll > 0.55 && seedRoll < 0.8) {
    const myOffset = step * (seedRoll > 0.65 ? 2 : 1);
    const myPrice = record.aucType === "FixPrice" ? base : ascending ? Math.max(base - myOffset, 1000) : base + myOffset;
    record.bets.push({
      id: record.id * 100 + 50,
      created_at: record.trading.startTime,
      auction_id: record.id,
      subscriber_id: CURRENT_USER.subscriberId,
      contact_name: CURRENT_USER.contactName,
      contact_phone: CURRENT_USER.contactPhone,
      price_with_vat: round2(myPrice),
      price_no_vat: round2(myPrice / (1 + record.trading.vatRate)),
      organization_id: CURRENT_USER.organizationId,
      organization_inn: CURRENT_USER.organizationInn,
      organization_name: CURRENT_USER.organizationName,
      transporter_comment: null,
      is_rejected: false,
      is_counter: false,
      place: null,
      is_win: false,
      run_number: 0,
      cancel_reason: "",
      price_info: {
        price_with_vat: round2(myPrice),
        price_no_vat: round2(myPrice / (1 + record.trading.vatRate)),
        payment_type: record.payment.form,
        vat_rate: "20",
      },
    });
  }

  recomputePlaces(record);
}

function initStore(): void {
  const records = buildSeedAuctions(new Date());
  records.forEach((record, index) => {
    seedHistoricalBets(record, index + 7);
    store.set(record.orderUid, record);
  });
}

initStore();

function matchesCity(cityName: string, filterValue: string | undefined): boolean {
  if (!filterValue) return true;
  return cityName.toLowerCase().includes(filterValue.trim().toLowerCase());
}

function isWithinRange(value: string, from?: string, to?: string): boolean {
  const time = new Date(value).getTime();
  if (from && time < new Date(from).getTime()) return false;
  if (to && time > new Date(to).getTime()) return false;
  return true;
}

function filterRecords(request: AuctionListRequest): AuctionRecord[] {
  return Array.from(store.values()).filter((record) => {
    if (request.cargo_num && !record.cargoNum.includes(request.cargo_num.trim())) return false;

    if (request.auc_type?.length && !(request.auc_type as string[]).includes(record.aucType)) return false;

    if (request.statuses?.length) {
      const allowedStatuses = request.statuses.map((n) => AUCTION_STATUS_BY_NUMBER[n]).filter(Boolean);
      if (!(allowedStatuses as string[]).includes(record.trading.status)) return false;
    }

    if (request.status?.length) {
      const userStatus = computeUserTradingStatus(record);
      if (!request.status.includes(userStatus)) return false;
    }

    if (!matchesCity(record.load.city.name, request.load_city)) return false;
    if (!matchesCity(record.unload.city.name, request.unload_city)) return false;

    if (request.load_date_from || request.load_date_to) {
      if (!isWithinRange(record.load.date, request.load_date_from, request.load_date_to)) return false;
    }
    if (request.unload_date_from || request.unload_date_to) {
      if (!isWithinRange(record.unload.date, request.unload_date_from, request.unload_date_to)) return false;
    }

    if (request.is_available !== undefined && record.trading.allowBetting !== request.is_available) return false;
    if (request.is_bidder !== undefined && isCurrentUserBidder(record) !== request.is_bidder) return false;
    if (request.is_favorite !== undefined && record.trading.isFavorite !== request.is_favorite) return false;

    if (request.weight_from !== undefined && record.cargo.weight < request.weight_from) return false;
    if (request.weight_to !== undefined && record.cargo.weight > request.weight_to) return false;
    if (request.volume_from !== undefined && record.cargo.volume < request.volume_from) return false;
    if (request.volume_to !== undefined && record.cargo.volume > request.volume_to) return false;

    if (request.body_types?.length && !request.body_types.includes(record.cargo.bodyType)) return false;

    const currentPrice = computeCurrentPrice(record);
    if (request.current_price_from != null && (currentPrice ?? 0) < request.current_price_from) return false;
    if (request.current_price_to != null && (currentPrice ?? 0) > request.current_price_to) return false;

    if (request.price_per_km_from != null || request.price_per_km_to != null) {
      const pricePerKm = record.distanceKm ? (currentPrice ?? 0) / record.distanceKm : 0;
      if (request.price_per_km_from != null && pricePerKm < request.price_per_km_from) return false;
      if (request.price_per_km_to != null && pricePerKm > request.price_per_km_to) return false;
    }

    return true;
  });
}

function sortRecords(records: AuctionRecord[], request: AuctionListRequest): AuctionRecord[] {
  const sorted = [...records];
  const sortEntries = Object.entries(request.sort ?? {});

  if (sortEntries.length > 0) {
    const [field, direction] = sortEntries[0]!;
    const dir = direction === "asc" ? 1 : -1;
    sorted.sort((a, b) => {
      if (field === "price_per_km") {
        return dir * ((a.distanceKm ? (computeCurrentPrice(a) ?? 0) / a.distanceKm : 0) - (b.distanceKm ? (computeCurrentPrice(b) ?? 0) / b.distanceKm : 0));
      }
      if (field === "current_price") {
        return dir * ((computeCurrentPrice(a) ?? 0) - (computeCurrentPrice(b) ?? 0));
      }
      return dir * (new Date(a.trading.startTime).getTime() - new Date(b.trading.startTime).getTime());
    });
    return sorted;
  }

  sorted.sort((a, b) => {
    const dir = request.is_oldest ? 1 : -1;
    return dir * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  });
  return sorted;
}

export function listAuctions(request: AuctionListRequest): AuctionListResponseBase {
  const page = Math.max(1, request.page ?? 1);
  const perPage = Math.min(Math.max(request.per_page ?? 20, 1), 100);

  const filtered = sortRecords(filterRecords(request), request);
  const total = filtered.length;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const currentPage = Math.min(page, lastPage);
  const start = (currentPage - 1) * perPage;
  const pageItems = filtered.slice(start, start + perPage);

  return {
    data: pageItems.map(toAuctionListItem),
    meta: {
      current_page: currentPage,
      from: total === 0 ? 0 : start + 1,
      last_page: lastPage,
      per_page: perPage,
      to: total === 0 ? 0 : start + pageItems.length,
      total,
    },
  };
}

export function getAuction(auctionUuid: string) {
  const record = store.get(auctionUuid);
  if (!record) throw new MockNotFoundError();
  return toAuctionShowResponse(record);
}

export function listBets(auctionUuid: string, all?: boolean): BetItem[] {
  const record = store.get(auctionUuid);
  if (!record) throw new MockNotFoundError();
  return all ? record.bets : record.bets.filter((bet) => !bet.is_rejected);
}

export function setBet(auctionUuid: string, payload: SetBetRequest): { current: number | null } {
  const record = store.get(auctionUuid);
  if (!record) throw new MockNotFoundError();

  const price = payload.price;

  if (typeof price !== "number" || Number.isNaN(price)) {
    throw new MockValidationError([{ field: "price", message: "Цена обязательна.", code: "required" }]);
  }
  if (price <= 0) {
    throw new MockValidationError([{ field: "price", message: "Цена должна быть больше 0.", code: "min_value" }]);
  }
  if (!computeCanSetBet(record)) {
    throw new MockValidationError([
      { field: "price", message: "Ставки в этом аукционе недоступны.", code: "bet_not_allowed" },
    ]);
  }

  const { priceMin, priceMax, priceStep } = record.trading;
  const current = computeCurrentPrice(record);
  const available = computeAvailablePrice(record);
  const ascending = record.aucType === "Down" || record.aucType === "Request";

  if (record.aucType === "FixPrice") {
    if (record.trading.priceStart !== null && price !== record.trading.priceStart) {
      throw new MockValidationError([
        { field: "price", message: `Цена должна быть равна фиксированной цене ${record.trading.priceStart}.`, code: "invalid_price" },
      ]);
    }
  } else {
    if (priceMin != null && price < priceMin) {
      throw new MockValidationError([{ field: "price", message: `Цена не может быть меньше ${priceMin}.`, code: "min_value" }]);
    }
    if (priceMax != null && price > priceMax) {
      throw new MockValidationError([{ field: "price", message: `Цена не может быть больше ${priceMax}.`, code: "max_value" }]);
    }
    if (current != null && priceStep != null) {
      const improvement = ascending ? current - price : price - current;
      const myBet = currentUserActiveBet(record);
      const isFirstBidBeatingStart = !myBet;
      if (isFirstBidBeatingStart ? improvement < 0 : improvement < priceStep) {
        const hint = available != null ? ` Доступная цена: ${available}.` : "";
        throw new MockValidationError([
          {
            field: "price",
            message: `Ставка должна улучшать текущую цену минимум на шаг ${priceStep}.${hint}`,
            code: "step_violation",
          },
        ]);
      }
    }
  }

  const myPreviousBet = currentUserActiveBet(record);
  if (myPreviousBet) {
    myPreviousBet.is_rejected = true;
    myPreviousBet.cancel_reason = "Заменена новой ставкой";
  }

  const bet: BetItem = {
    id: Date.now(),
    created_at: new Date().toISOString().replace(/\.\d+Z$/, ""),
    auction_id: record.id,
    subscriber_id: CURRENT_USER.subscriberId,
    contact_name: CURRENT_USER.contactName,
    contact_phone: CURRENT_USER.contactPhone,
    price_with_vat: round2(price),
    price_no_vat: round2(price / (1 + record.trading.vatRate)),
    organization_id: CURRENT_USER.organizationId,
    organization_inn: CURRENT_USER.organizationInn,
    organization_name: CURRENT_USER.organizationName,
    transporter_comment: null,
    is_rejected: false,
    is_counter: false,
    place: null,
    is_win: false,
    run_number: 0,
    cancel_reason: "",
    price_info: {
      price_with_vat: round2(price),
      price_no_vat: round2(price / (1 + record.trading.vatRate)),
      payment_type: record.payment.form,
      vat_rate: "20",
    },
  };

  record.bets.push(bet);
  recomputePlaces(record);

  return { current: computeCurrentPrice(record) };
}

export function resetStore(): void {
  store.clear();
  initStore();
}
