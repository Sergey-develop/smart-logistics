import { CITIES } from "@/shared/lib/cities";
import { CURRENT_USER } from "./current-user";
import { createRng, floatBetween, intBetween, pick, seededUuid, weighted } from "./random";
import type { AuctionRecord } from "./types";
import type { AuctionType } from "@/entities/auction/model/types";

const CARGO_NAMES = [
  "Мороженое",
  "Металлопрокат",
  "Стройматериалы",
  "Одежда",
  "Бытовая техника",
  "Продукты питания",
  "Мебель",
  "Автозапчасти",
  "Бумага и картон",
  "Химическая продукция",
];

const BODY_TYPES = ["тентованный", "фургон", "рефрижератор", "изотерм", "площадка", "контейнеровоз"];

const AUC_TYPES: [AuctionType, number][] = [
  ["Request", 3],
  ["Up", 2],
  ["Down", 4],
  ["FixPrice", 2],
];

function toIso(date: Date): string {
  return date.toISOString().replace(/\.\d+Z$/, "").replace(/Z$/, "");
}

function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * 60 * 60 * 1000);
}

function addDays(date: Date, days: number): Date {
  return addHours(date, days * 24);
}

const AUCTION_STATUSES_BY_TYPE: Record<AuctionType, string[]> = {
  Request: ["Planning", "Auction", "InProgress", "Finished"],
  Up: ["Auction", "DeterminateWinner", "WaitDeal", "Finished"],
  Down: ["Auction", "DeterminateWinner", "WaitDeal", "Finished"],
  FixPrice: ["Auction", "InProgress", "Finished"],
  Unknown: ["Unknown"],
};

export function buildSeedAuctions(now: Date, count = 54): AuctionRecord[] {
  const rng = createRng(1337);
  const records: AuctionRecord[] = [];

  for (let i = 0; i < count; i++) {
    const id = 1000 + i;
    const aucType = weighted(rng, AUC_TYPES);
    const statusPool = AUCTION_STATUSES_BY_TYPE[aucType];
    const status = pick(rng, statusPool) as AuctionRecord["trading"]["status"];

    const loadCity = pick(rng, CITIES);
    let unloadCity = pick(rng, CITIES);
    let guard = 0;
    while (unloadCity.gcId === loadCity.gcId && guard < 10) {
      unloadCity = pick(rng, CITIES);
      guard++;
    }

    const createdAt = addDays(now, -intBetween(rng, 0, 20));
    const loadDate = addDays(now, intBetween(rng, -5, 20));
    const unloadDate = addHours(loadDate, intBetween(rng, 6, 96));
    const cargoDate = addDays(createdAt, -intBetween(rng, 0, 3));

    const startTime = addHours(createdAt, intBetween(rng, 1, 6));
    const stopTime = addHours(startTime, intBetween(rng, 1, 48));

    const distanceKm = intBetween(rng, 150, 3200);
    const priceStart = intBetween(rng, 15, 260) * 1000;
    const step = Math.max(500, Math.round((priceStart * 0.02) / 100) * 100);
    const priceMin = aucType === "Down" ? Math.round(priceStart * 0.7) : null;
    const priceMax = aucType === "Up" ? Math.round(priceStart * 1.3) : null;

    const isAuctionLive = status === "Auction";
    const isAccredited = rng() > 0.15;
    const allowBetting = isAuctionLive && isAccredited && rng() > 0.1;

    const hideBetsHistory = rng() > 0.85;
    const hidePointsAddressAndContacts = rng() > 0.8;
    const noViewCargoPrice = rng() > 0.7;

    const weight = floatBetween(rng, 1, 22, 1);
    const volume = floatBetween(rng, 1, 90, 1);
    const bodyType = pick(rng, BODY_TYPES);
    const cargoName = pick(rng, CARGO_NAMES);

    const hasCarRequirements = rng() > 0.4;

    const record: AuctionRecord = {
      id,
      orderUid: seededUuid(rng),
      cargoNum: String(1000000 + id).padStart(11, "0"),
      cargoDate: toIso(cargoDate),
      createdAt: toIso(createdAt),
      aucType,
      isAssembly: rng() > 0.9,
      priorityIndex: i,

      organizer: {
        subscriberId: 90 + (i % 12),
        subscriberCode: String(10000 + (i % 12)),
        infobaseCode: "RU_Cargo_01",
        organizationId: 300 + (i % 12),
        organizationName: pick(rng, ["ЛИМ", "ТрансЛогистик", "КаргоСервис", "ТЭК Восток", "СпецПеревозки"]),
        organizationInn: String(7700000000 + id),
        organizationKpp: "770301001",
        isHideOrganization: rng() > 0.9,
      },

      contacts:
        rng() > 0.2
          ? [
              {
                name: "Иванов Иван Иванович",
                phone: "+79001234567",
                work_phone: null,
                uid: seededUuid(rng),
                email: "logist@example.com",
              },
            ]
          : [],

      load: { city: loadCity, address: `ул. Транспортная, ${intBetween(rng, 1, 200)}`, date: toIso(loadDate) },
      unload: { city: unloadCity, address: `ул. Складская, ${intBetween(rng, 1, 200)}`, date: toIso(unloadDate) },
      distanceKm,

      cargo: {
        name: cargoName,
        weight,
        volume,
        bodyType,
        truckCount: intBetween(rng, 1, 2),
        isCargo: true,
        isInternational: rng() > 0.85,
        containered: rng() > 0.8,
        price: String(intBetween(rng, 50_000, 900_000)),
        currency: 643,
        tempFrom: rng() > 0.7 ? intBetween(rng, -20, -5) : null,
        tempTo: rng() > 0.7 ? intBetween(rng, 0, 10) : null,
        docs: {
          tir: rng() > 0.7,
          cmr: rng() > 0.5,
          t1: rng() > 0.85,
          med: rng() > 0.9,
        },
        loadingTypes: {
          side: rng() > 0.5,
          top: rng() > 0.7,
          rear: rng() > 0.3,
          full: rng() > 0.6,
        },
        car: hasCarRequirements
          ? {
              type: pick(rng, ["Тягач", "Автопоезд", "Изотерм", "Рефрижератор"]),
              weight: floatBetween(rng, 10, 22, 1),
              volume: floatBetween(rng, 60, 96, 1),
              width: 2.4,
              length: floatBetween(rng, 12, 16, 1),
              height: floatBetween(rng, 2.4, 3, 1),
            }
          : null,
      },

      payment: {
        form: "Безналичная с НДС",
        currencyCode: "643",
        consignor: null,
        consignee: null,
        condition: "По оригиналам накладных (ТН, ТТН, CMR)",
        conditionPredefined: "ПоОригиналамНакладных",
        delay: pick(rng, [0, 7, 14, 30, 45]),
        delayType: "CalendarDays",
        prepay: "0",
      },

      trading: {
        status,
        startTime: toIso(startTime),
        stopTime: toIso(stopTime),
        bidMeasurementType: aucType === "FixPrice" ? "PerRoute" : pick(rng, ["PerRoute", "PerKm"]),
        allowBetting,
        allowCounterBets: rng() > 0.3,
        hideBetsHistory,
        hidePlaces: rng() > 0.85,
        noViewCargoPrice,
        hidePointsAddressAndContacts,
        isFavorite: rng() > 0.85,
        isAccredited,
        sendDealBeforeLoad: rng() > 0.8,
        chatId: rng() > 0.6 ? seededUuid(rng) : null,
        vatRate: 0.2,
        priceStart,
        priceMin,
        priceMax,
        priceStep: step,
        prolongAfterBet: pick(rng, [5, 10, 15, null]),
        winnerConfirm: pick(rng, [1, 2, null]),
        transmissionTimeIn: pick(rng, [12, 24, 48, null]),
        coefficient: pick(rng, [10, 15, null]),
      },

      admittedOrganizations: [
        {
          id: CURRENT_USER.organizationId,
          inn: CURRENT_USER.organizationInn,
          is_main: true,
          name: CURRENT_USER.organizationName,
          full_name: `Общество с ограниченной ответственностью «${CURRENT_USER.organizationName}»`,
          site: null,
          subscriber_id: CURRENT_USER.subscriberId,
          subscriber_code: "54321",
          subscriber_role: null,
          infobase_code: "RU_Cargo_01",
          infobase_address: null,
          nalog_key: null,
          hide_me: false,
          current_vat_rate: "20",
        },
      ],

      assembly: { num: null, date: null },

      bets: [],
    };

    records.push(record);
  }

  return records;
}
