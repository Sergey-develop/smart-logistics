import type { AuctionStatus, AuctionType, BidMeasurementType, TradingStatus } from "../model/types";

export const AUCTION_TYPE_LABELS: Record<AuctionType, string> = {
  Request: "Заявочный",
  Up: "На повышение",
  Down: "На понижение",
  FixPrice: "Фикс. цена",
  Unknown: "Неизвестный тип",
};

export const AUCTION_TYPE_OPTIONS: { value: Exclude<AuctionType, "Unknown">; label: string }[] = [
  { value: "Request", label: AUCTION_TYPE_LABELS.Request },
  { value: "Up", label: AUCTION_TYPE_LABELS.Up },
  { value: "Down", label: AUCTION_TYPE_LABELS.Down },
  { value: "FixPrice", label: AUCTION_TYPE_LABELS.FixPrice },
];

export const AUCTION_STATUS_LABELS: Record<AuctionStatus, string> = {
  Planning: "Планирование",
  Auction: "Торги идут",
  DeterminateWinner: "Определение победителя",
  WaitDeal: "Ожидание сделки",
  InProgress: "В работе",
  Finished: "Завершён",
  Stopped: "Остановлен",
  Canceled: "Отменён",
  Unknown: "Неизвестный статус",
};

/** Maps the numeric 1-7 `statuses` filter to the string AuctionStatus enum. */
export const AUCTION_STATUS_BY_NUMBER: Record<number, Exclude<AuctionStatus, "Unknown">> = {
  1: "Planning",
  2: "Auction",
  3: "DeterminateWinner",
  4: "WaitDeal",
  5: "InProgress",
  6: "Finished",
  7: "Stopped",
};

export const AUCTION_STATUS_OPTIONS: { value: Exclude<AuctionStatus, "Unknown">; label: string }[] = (
  Object.entries(AUCTION_STATUS_BY_NUMBER) as unknown as [string, Exclude<AuctionStatus, "Unknown">][]
).map(([, status]) => ({ value: status, label: AUCTION_STATUS_LABELS[status] }));

/** Numeric variant (1-7) of the same statuses, used by the `statuses` list filter. */
export const AUCTION_STATUS_NUMERIC_OPTIONS: { value: number; label: string }[] = Object.entries(
  AUCTION_STATUS_BY_NUMBER,
).map(([num, status]) => ({ value: Number(num), label: AUCTION_STATUS_LABELS[status] }));

export const TRADING_STATUS_LABELS: Record<TradingStatus, string> = {
  NotParticipating: "Не участвует",
  Leading: "Лидирует",
  Losing: "Перебит",
  OnPending: "На рассмотрении",
  Confirmed: "Подтверждён",
  ChoosingWinner: "Выбор победителя",
  Winner: "Победитель",
  Accepted: "Принят",
  Unknown: "Неизвестный статус",
};

export const TRADING_STATUS_OPTIONS: { value: Exclude<TradingStatus, "Unknown">; label: string }[] = [
  { value: "NotParticipating", label: TRADING_STATUS_LABELS.NotParticipating },
  { value: "Leading", label: TRADING_STATUS_LABELS.Leading },
  { value: "Losing", label: TRADING_STATUS_LABELS.Losing },
  { value: "OnPending", label: TRADING_STATUS_LABELS.OnPending },
  { value: "Confirmed", label: TRADING_STATUS_LABELS.Confirmed },
  { value: "ChoosingWinner", label: TRADING_STATUS_LABELS.ChoosingWinner },
  { value: "Winner", label: TRADING_STATUS_LABELS.Winner },
  { value: "Accepted", label: TRADING_STATUS_LABELS.Accepted },
];

export const BID_MEASUREMENT_LABELS: Record<BidMeasurementType, string> = {
  PerRoute: "за рейс",
  PerKm: "за км",
  Unknown: "",
};

export function tradingStatusTone(status: TradingStatus): "success" | "danger" | "neutral" | "warning" {
  switch (status) {
    case "Winner":
    case "Confirmed":
    case "Accepted":
      return "success";
    case "Losing":
      return "danger";
    case "Leading":
    case "OnPending":
    case "ChoosingWinner":
      return "warning";
    default:
      return "neutral";
  }
}

export function auctionStatusTone(status: AuctionStatus): "success" | "danger" | "neutral" | "warning" {
  switch (status) {
    case "Finished":
      return "success";
    case "Canceled":
    case "Stopped":
      return "danger";
    case "Auction":
    case "DeterminateWinner":
    case "WaitDeal":
      return "warning";
    default:
      return "neutral";
  }
}
