import { activityPackages } from "./activity-packages";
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

export function activityChoice(activity, packageId, date) {
  if (!validBookingDate(date)) return null;
  const option = activityPackages(activity).find(({ id, stayLegacyId }) => id === packageId || (stayLegacyId && stayLegacyId === packageId));
  return option ? { packageId: option.id, date } : null;
}

export function activityDateInTrip(date, today, checkIn, checkOut) {
  return date >= today && (!checkIn || date >= checkIn) && (!checkOut || date <= checkOut);
}

export function activityQuantityLimit(activity, date, checkOut) {
  if (activity.requestOnly) return 1;
  if (!activity.consecutiveDays || !date || !checkOut) return MAX_ADD_ON_QUANTITY;
  const days = (bookingDate(checkOut) - bookingDate(date)) / 86_400_000 + 1;
  return Math.max(0, Math.min(MAX_ADD_ON_QUANTITY, days));
}

export function bookingSelection(query, activities) {
  const date = (key) => validBookingDate(query[key]) ? query[key] : "";
  const quantities = Object.fromEntries(activities.flatMap(({ id }) => {
    const value = query[id];
    return typeof value === "string" && /^\d{1,2}$/.test(value) && Number(value) > 0 && Number(value) <= MAX_ADD_ON_QUANTITY
      ? [[id, Number(value)]] : [];
  }));
  const addOns = Object.fromEntries(activities.flatMap((activity) => {
    const { id } = activity;
    const choice = quantities[id] && activityChoice(activity, query[`${id}-package`], query[`${id}-date`]);
    return choice ? [[id, choice]] : [];
  }));
  return {
    unitId: typeof query.unit === "string" ? query.unit : "",
    checkIn: date("checkIn"),
    checkOut: date("checkOut"),
    guests: typeof query.guests === "string" && /^\d{1,3}$/.test(query.guests) ? Number(query.guests) : null,
    quantities,
    addOns,
  };
}

export function stayBookingHref(id, selection, review = false, campaign) {
  const path = campaign && !review ? `/r/${encodeURIComponent(campaign.toUpperCase())}` : `/vip-stay/${encodeURIComponent(id)}`;
  if (!selection) return `${path}/review`;
  const { unitId, checkIn, checkOut, guests, quantities, addOns = {} } = selection;
  const query = new URLSearchParams({ unit: unitId, checkIn, checkOut, guests: guests ?? "" });
  if (review && campaign) query.set("campaign", campaign);
  for (const [key, quantity] of Object.entries(quantities)) {
    if (!quantity) continue;
    query.set(key, quantity);
    if (addOns[key]) {
      query.set(`${key}-package`, addOns[key].packageId);
      query.set(`${key}-date`, addOns[key].date);
    }
  }
  return `${path}${review ? "/review" : ""}?${query}${review ? "" : "#trip-cart"}`;
}
