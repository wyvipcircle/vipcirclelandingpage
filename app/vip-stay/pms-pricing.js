import "server-only";

import { baliToday } from "../r/stay-data";
import { money } from "./pricing";

export async function pmsStayPrice(stay, { checkIn, checkOut, guests }) {
  const base = process.env.VIP_BOOKINGS_SUPABASE_URL;
  const key = process.env.VIP_BOOKINGS_SUPABASE_SECRET_KEY;
  if (!base || !key || !stay.propertyId) return null;
  try {
    const response = await fetch(new URL("/functions/v1/vip-property-pms-quote", base), {
      method: "POST", headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ propertyId: stay.propertyId, checkIn, checkOut, guests }),
      cache: "no-store", signal: AbortSignal.timeout(8500),
    });
    if (!response.ok) return null;
    const price = await response.json();
    return /^[A-Z]{3}$/.test(price?.currency ?? "") && Number.isSafeInteger(price.cents) && price.cents > 0
      ? price : null;
  } catch {
    return null;
  }
}

export async function indicativePmsQuote(stay) {
  if (stay.rateSource !== "pms") return null;
  const tomorrow = Date.parse(baliToday()) + 86400000;
  const day = (time) => new Date(time).toISOString().slice(0, 10);
  return pmsStayPrice(stay, { checkIn: day(tomorrow), checkOut: day(tomorrow + 86400000), guests: 1 });
}

export async function indicativePmsRate(stay) {
  if (stay.rateSource !== "pms") return stay.rate;
  const quote = await indicativePmsQuote(stay);
  return quote ? money(quote) : "";
}
