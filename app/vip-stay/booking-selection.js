import { MAX_ADD_ON_QUANTITY } from "./trip";

export const bookingDateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

export function bookingDate(value) {
  return new Date(`${value}T00:00:00Z`);
}

export function validBookingDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = bookingDate(value);
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function bookingSelection(query, activities) {
  const date = (key) => validBookingDate(query[key]) ? query[key] : "";
  return {
    unitId: typeof query.unit === "string" ? query.unit : "",
    checkIn: date("checkIn"),
    checkOut: date("checkOut"),
    guests: typeof query.guests === "string" && /^\d{1,3}$/.test(query.guests) ? Number(query.guests) : null,
    quantities: Object.fromEntries(activities.flatMap(({ id }) => {
      const value = query[id];
      return typeof value === "string" && /^\d{1,2}$/.test(value) && Number(value) > 0 && Number(value) <= MAX_ADD_ON_QUANTITY
        ? [[id, Number(value)]] : [];
    })),
  };
}

export function stayBookingHref(id, selection, review = false) {
  const path = `/vip-stay/${encodeURIComponent(id)}`;
  if (!selection) return `${path}/review`;
  const { unitId, checkIn, checkOut, guests, quantities } = selection;
  const query = new URLSearchParams({ unit: unitId, checkIn, checkOut, guests: guests ?? "" });
  for (const [key, quantity] of Object.entries(quantities)) {
    if (quantity) query.set(key, quantity);
  }
  return `${path}${review ? "/review" : ""}?${query}${review ? "" : "#trip-cart"}`;
}
