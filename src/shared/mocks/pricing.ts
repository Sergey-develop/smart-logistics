import type { AuctionType, TradingStatus } from "@/entities/auction/model/types";
import type { BetItem } from "@/entities/bet/model/types";
import { CURRENT_USER } from "./current-user";
import type { AuctionRecord } from "./types";

export function activeBets(record: AuctionRecord): BetItem[] {
  return record.bets.filter((bet) => !bet.is_rejected);
}

/** `true` when a lower price is the winning direction (Down / Request); `false` for Up. FixPrice has no direction. */
function isAscendingBetter(aucType: AuctionType): boolean {
  return aucType === "Down" || aucType === "Request";
}

export function computeCurrentPrice(record: AuctionRecord): number | null {
  if (record.aucType === "FixPrice") return record.trading.priceStart;

  const active = activeBets(record);
  if (active.length === 0) return record.trading.priceStart;

  const prices = active.map((bet) => bet.price_with_vat);
  return isAscendingBetter(record.aucType) ? Math.min(...prices) : Math.max(...prices);
}

export function computeCurrentPriceNoVat(record: AuctionRecord): number | null {
  const current = computeCurrentPrice(record);
  if (current === null) return null;
  return round2(current / (1 + record.trading.vatRate));
}

export function computeAvailablePrice(record: AuctionRecord): number | null {
  const current = computeCurrentPrice(record);
  if (current === null) return null;
  const step = record.trading.priceStep;

  if (record.aucType === "FixPrice") return current;
  if (step === null) return current;

  if (isAscendingBetter(record.aucType)) {
    const next = current - step;
    return record.trading.priceMin !== null ? Math.max(next, record.trading.priceMin) : next;
  }
  const next = current + step;
  return record.trading.priceMax !== null ? Math.min(next, record.trading.priceMax) : next;
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Recomputes `place` (1-based rank, best offer first) for every active bet, mutating the array in place. */
export function recomputePlaces(record: AuctionRecord): void {
  const ascending = isAscendingBetter(record.aucType);
  const active = record.bets.filter((bet) => !bet.is_rejected);

  const sorted = [...active].sort((a, b) => {
    const diff = ascending ? a.price_with_vat - b.price_with_vat : b.price_with_vat - a.price_with_vat;
    if (diff !== 0) return diff;
    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });

  sorted.forEach((bet, index) => {
    bet.place = index + 1;
    bet.is_win = index === 0 && (record.trading.status === "Finished" || record.trading.status === "WaitDeal");
  });

  for (const bet of record.bets) {
    if (bet.is_rejected) {
      bet.place = null;
      bet.is_win = false;
    }
  }
}

export function currentUserActiveBet(record: AuctionRecord): BetItem | undefined {
  return activeBets(record)
    .filter((bet) => bet.organization_id === CURRENT_USER.organizationId)
    .sort((a, b) => (a.place ?? Infinity) - (b.place ?? Infinity))[0];
}

export function isCurrentUserBidder(record: AuctionRecord): boolean {
  return record.bets.some((bet) => bet.organization_id === CURRENT_USER.organizationId);
}

export function computeUserTradingStatus(record: AuctionRecord): TradingStatus {
  const myBet = currentUserActiveBet(record);
  if (!myBet) return "NotParticipating";

  const isTerminal = record.trading.status === "Finished" || record.trading.status === "WaitDeal";
  if (myBet.place === 1) return isTerminal ? "Winner" : "Leading";
  return "Losing";
}

export function computeCanSetBet(record: AuctionRecord): boolean {
  if (!record.trading.allowBetting) return false;
  if (record.aucType === "FixPrice") {
    // Once someone has won at the fixed price, bidding closes.
    return !record.bets.some((bet) => bet.is_win);
  }
  return true;
}
