export interface CityDictItem {
  gcId: number;
  name: string;
}

export const CITIES: CityDictItem[] = [
  { gcId: 59, name: "Пермь" },
  { gcId: 100, name: "Москва" },
  { gcId: 2, name: "Санкт-Петербург" },
  { gcId: 43, name: "Екатеринбург" },
  { gcId: 66, name: "Новосибирск" },
  { gcId: 71, name: "Казань" },
  { gcId: 12, name: "Нижний Новгород" },
  { gcId: 77, name: "Самара" },
  { gcId: 84, name: "Ростов-на-Дону" },
  { gcId: 91, name: "Краснодар" },
  { gcId: 33, name: "Воронеж" },
  { gcId: 25, name: "Челябинск" },
  { gcId: 48, name: "Уфа" },
  { gcId: 19, name: "Тюмень" },
  { gcId: 8, name: "Иркутск" },
];

export function findCityByName(name: string): CityDictItem | undefined {
  const normalized = name.trim().toLowerCase();
  return CITIES.find((city) => city.name.toLowerCase() === normalized);
}

export function findCityByGcId(gcId: number): CityDictItem | undefined {
  return CITIES.find((city) => city.gcId === gcId);
}
