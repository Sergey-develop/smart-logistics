import type {
  AuctionListItem,
  AuctionStatus,
  AuctionType,
  TradingStatus,
} from "../model/types";
import { AUCTION_STATUS_LABELS, AUCTION_TYPE_LABELS, TRADING_STATUS_LABELS } from "./enums";

export type AuctionPrimaryActionKind = "make-bet" | "change-bet" | "view-bets" | "disabled";

export interface AuctionPrimaryAction {
  kind: AuctionPrimaryActionKind;
  label: string;
}

/** Structural subset shared by AuctionListItemTrading and AuctionShowTrading. */
export interface AuctionPrimaryActionInput {
  can_set_bet: boolean;
  is_bidder: boolean;
  your: { bet: boolean } | null;
}

/**
 * Pure decision table for the card/detail primary action, kept isolated from
 * rendering so it can be unit-tested without mounting components.
 */
export function computeAuctionPrimaryAction(trading: AuctionPrimaryActionInput): AuctionPrimaryAction {
  const hasMyBet = Boolean(trading.your?.bet);

  if (trading.can_set_bet) {
    return hasMyBet
      ? { kind: "change-bet", label: "Изменить ставку" }
      : { kind: "make-bet", label: "Сделать ставку" };
  }

  if (trading.is_bidder || hasMyBet) {
    return { kind: "view-bets", label: "Смотреть ставки" };
  }

  return { kind: "disabled", label: "Ставки недоступны" };
}

export interface AuctionCardViewModel {
  auctionUuid: string;
  cargoNum: string;
  aucType: AuctionType;
  aucTypeLabel: string;
  status: AuctionStatus;
  statusLabel: string;
  userStatus: TradingStatus;
  userStatusLabel: string;
  loadCity: string;
  unloadCity: string;
  loadDate: string;
  unloadDate: string;
  cargoName: string;
  cargoWeight: number;
  cargoVolume: number;
  bodyType: string;
  currentPrice: number | null;
  pricePerKm: number | null;
  hasMyBet: boolean;
  isAvailable: boolean;
  primaryAction: AuctionPrimaryAction;
}

export function mapAuctionListItemToCardViewModel(item: AuctionListItem): AuctionCardViewModel {
  return {
    auctionUuid: item.main.order_uid,
    cargoNum: item.main.cargo_num,
    aucType: item.main.auc_type,
    aucTypeLabel: AUCTION_TYPE_LABELS[item.main.auc_type],
    status: item.trading.status,
    statusLabel: AUCTION_STATUS_LABELS[item.trading.status],
    userStatus: item.trading.status_mobile,
    userStatusLabel: TRADING_STATUS_LABELS[item.trading.status_mobile],
    loadCity: item.route.load.city,
    unloadCity: item.route.unload.city,
    loadDate: item.route.load.date,
    unloadDate: item.route.unload.date,
    cargoName: item.cargo.name,
    cargoWeight: item.cargo.weight,
    cargoVolume: item.cargo.volume,
    bodyType: item.cargo.body_type,
    currentPrice: item.trading.price?.current ?? null,
    pricePerKm: item.main.price_per_km,
    hasMyBet: Boolean(item.trading.your?.bet),
    isAvailable: item.trading.is_available,
    primaryAction: computeAuctionPrimaryAction(item.trading),
  };
}
