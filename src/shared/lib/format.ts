const priceFormatter = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 0,
});

const priceFormatterFraction = new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: 2,
});

export function formatPrice(value: number | null | undefined, opts?: { fraction?: boolean }): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return opts?.fraction ? priceFormatterFraction.format(value) : priceFormatter.format(value);
}

export function formatCurrency(value: number | null | undefined, opts?: { fraction?: boolean }): string {
  const formatted = formatPrice(value, opts);
  return formatted === "—" ? formatted : `${formatted} ₽`;
}

const dateTimeFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return dateTimeFormatter.format(date);
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return dateFormatter.format(date);
}

export function formatNumber(value: number | null | undefined, unit?: string): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const formatted = priceFormatterFraction.format(value);
  return unit ? `${formatted} ${unit}` : formatted;
}
