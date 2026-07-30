function pad(value: number): string {
  return String(Math.abs(value)).padStart(2, "0");
}

/** Formats a Date as ISO 8601 with an explicit numeric UTC offset (required by the auctions filter schema). */
export function toIsoWithOffset(date: Date): string {
  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const offsetHours = pad(Math.floor(Math.abs(offsetMinutes) / 60));
  const offsetMins = pad(Math.abs(offsetMinutes) % 60);

  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${sign}${offsetHours}:${offsetMins}`;
}

/** Converts a plain `YYYY-MM-DD` (as produced by `<input type="date">`) into an API-ready ISO datetime. */
export function dateOnlyToApiDateTime(dateOnly: string, boundary: "start" | "end"): string {
  const time = boundary === "start" ? "00:00:00" : "23:59:59";
  const date = new Date(`${dateOnly}T${time}`);
  return toIsoWithOffset(date);
}
