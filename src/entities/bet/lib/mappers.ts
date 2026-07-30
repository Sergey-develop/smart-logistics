import type { BetItem } from "../model/types";

export interface BetViewModel {
  id: number;
  createdAt: string;
  carrierName: string;
  carrierInn: string;
  priceWithVat: number;
  priceNoVat: number;
  place: number | null;
  isWin: boolean;
  isCancelled: boolean;
  cancelReason: string | null;
  isCounter: boolean;
  contactName: string;
  contactPhone: string;
}

export function mapBetItemToViewModel(bet: BetItem): BetViewModel {
  return {
    id: bet.id,
    createdAt: bet.created_at,
    carrierName: bet.organization_name || bet.contact_name,
    carrierInn: bet.organization_inn,
    priceWithVat: bet.price_with_vat,
    priceNoVat: bet.price_no_vat,
    place: bet.place,
    isWin: bet.is_win,
    isCancelled: bet.is_rejected,
    cancelReason: bet.cancel_reason || null,
    isCounter: bet.is_counter,
    contactName: bet.contact_name,
    contactPhone: bet.contact_phone,
  };
}

/** Participants are counted by distinct carrier organization, not by bet count (one carrier may re-bid). */
export function countBetParticipants(bets: BetItem[]): number {
  return new Set(bets.map((bet) => bet.organization_id)).size;
}
