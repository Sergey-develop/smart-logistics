import type {
  AdmittedOrganization,
  Assembly,
  AuctionStatus,
  AuctionType,
  BidMeasurementType,
  Contact,
  Docs,
  LoadingTypes,
  PaymentDelayType,
} from "@/entities/auction/model/types";
import type { BetItem } from "@/entities/bet/model/types";
import type { CityDictItem } from "@/shared/lib/cities";

export interface AuctionRoutePointRecord {
  city: CityDictItem;
  address: string;
  date: string;
}

/**
 * The seed generator always fills every dimension when car requirements exist
 * (never a partial/nullable mix), so the internal record uses non-nullable
 * numbers — this satisfies both the list contract (non-nullable) and the
 * detail contract (nullable-but-a-number-is-fine) when presented.
 */
export interface SeedCarRequirements {
  type: string;
  weight: number;
  volume: number;
  width: number;
  length: number;
  height: number;
}

export interface AuctionRecord {
  id: number;
  orderUid: string;
  cargoNum: string;
  cargoDate: string;
  createdAt: string;
  aucType: AuctionType;
  isAssembly: boolean;
  priorityIndex: number;

  organizer: {
    subscriberId: number;
    subscriberCode: string;
    infobaseCode: string;
    organizationId: number;
    organizationName: string;
    organizationInn: string;
    organizationKpp: string;
    isHideOrganization: boolean;
  };

  contacts: Contact[];

  load: AuctionRoutePointRecord;
  unload: AuctionRoutePointRecord;
  distanceKm: number | null;

  cargo: {
    name: string;
    weight: number;
    volume: number;
    bodyType: string;
    truckCount: number;
    isCargo: boolean;
    isInternational: boolean;
    containered: boolean;
    price: string;
    currency: number;
    tempFrom: number | null;
    tempTo: number | null;
    docs: Docs;
    loadingTypes: LoadingTypes;
    car: SeedCarRequirements | null;
  };

  payment: {
    form: string;
    currencyCode: string;
    consignor: string | null;
    consignee: string | null;
    condition: string | null;
    conditionPredefined: string | null;
    delay: number | null;
    delayType: PaymentDelayType | null;
    prepay: string | null;
  };

  trading: {
    status: AuctionStatus;
    startTime: string;
    stopTime: string;
    bidMeasurementType: BidMeasurementType | null;
    allowBetting: boolean;
    allowCounterBets: boolean;
    hideBetsHistory: boolean;
    hidePlaces: boolean;
    noViewCargoPrice: boolean;
    hidePointsAddressAndContacts: boolean;
    isFavorite: boolean;
    isAccredited: boolean;
    sendDealBeforeLoad: boolean;
    chatId: string | null;
    vatRate: number;
    priceStart: number | null;
    priceMin: number | null;
    priceMax: number | null;
    priceStep: number | null;
    prolongAfterBet: number | null;
    winnerConfirm: number | null;
    transmissionTimeIn: number | null;
    coefficient: number | null;
  };

  admittedOrganizations: AdmittedOrganization[];
  assembly: Assembly;

  bets: BetItem[];
}
