"use server";

import { getContent } from "../cms/store";
import { baliToday, tokenPattern } from "../r/stay-data";
import { bookedActivity } from "./activity-packages";
import { activityDateInTrip, bookingDate, bookingSelection } from "./booking-selection";
import { linePrice, priceTotals } from "./pricing";
import { propertyPreview } from "./property-preview";
import { stayLifestyleActivities } from "./stay-lifestyle";
import { tripOptions } from "./trip";

export async function simulateWebsiteBooking(id, selection, contact, method, token) {
  const error = "We couldn’t save the booking simulation. Please try again.";
  if (!tokenPattern.test(token) || !["Apple Pay", "Link", "Card"].includes(method) || !selection || !contact) return { error };
  const name = [contact.firstName, contact.lastName].map((part) => typeof part === "string" ? part.trim() : "");
  const email = typeof contact.email === "string" ? contact.email.trim() : "";
  const phone = typeof contact.phone === "string" ? contact.phone.trim() : "";
  if (name.some((part) => !part || part.length > 60) || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      (phone && (phone.length > 30 || !/^\+?[0-9 ()-]+$/.test(phone) || phone.replace(/\D/g, "").length < 6))) {
    return { error: "Check the guest name, email and phone number." };
  }

  const base = process.env.VIP_BOOKINGS_SUPABASE_URL;
  const key = process.env.VIP_BOOKINGS_SUPABASE_SECRET_KEY;
  if (!base || !key) return { error: "Booking simulations are currently unavailable." };

  try {
    const { showcaseCards } = await getContent("vip-stay");
    const property = showcaseCards.find((item) => item.id === id);
    if (!property) return { error: "This property is no longer listed." };
    const options = tripOptions(property);
    const preview = propertyPreview(property);
    const unit = [...options.units, ...(preview?.units ?? [])].find((item) => item.id === selection.unitId);
    const activities = await stayLifestyleActivities([...options.activities, ...(preview?.activities ?? [])]);
    const query = { unit: selection.unitId, checkIn: selection.checkIn, checkOut: selection.checkOut, guests: String(selection.guests) };
    for (const [key, quantity] of Object.entries(selection.quantities ?? {})) {
      if (!quantity || !activities.some(({ id }) => id === key)) continue;
      query[key] = String(quantity);
      query[key + "-package"] = selection.addOns?.[key]?.packageId;
      query[key + "-date"] = selection.addOns?.[key]?.date;
    }
    const { checkIn, checkOut, guests, quantities, addOns } = bookingSelection(query, activities);
    const today = baliToday();
    if (!unit || !checkIn || !checkOut || checkIn < today || checkOut <= checkIn || !guests || guests > (Number(unit.guests) || 100) ||
        Object.entries(selection.quantities ?? {}).some(([key, quantity]) => quantity && quantities[key] !== quantity) ||
        Object.keys(quantities).some((key) => !addOns[key] || !activityDateInTrip(addOns[key].date, today, checkIn, checkOut))) {
      return { error: "Review your stay dates, guest count and add-ons before continuing." };
    }
    const selected = activities.filter(({ id }) => quantities[id]).map((item) => bookedActivity(item, addOns[item.id]));
    const nights = (bookingDate(checkOut) - bookingDate(checkIn)) / 86400000;
    const prices = [linePrice(unit.rate, nights), ...selected.map((item) => linePrice(item.rate, quantities[item.id]))];
    const totals = priceTotals(prices);
    if (prices.some((price) => !price) || totals.size !== 1 || !totals.has("IDR") || totals.get("IDR") % 100 !== 0) {
      return { error: "A complete IDR price is required to simulate payment." };
    }
    const headers = { apikey: key, "Content-Type": "application/json" };
    if (!key.startsWith("sb_secret_")) headers.Authorization = "Bearer " + key;
    const response = await fetch(new URL("/rest/v1/rpc/vip_record_website_booking", base), {
      method: "POST", headers, signal: AbortSignal.timeout(8000), cache: "no-store",
      body: JSON.stringify({
        booking_reference: "VC-WEB-" + token, property_name: property.name, arrival: checkIn, departure: checkOut,
        value_idr: totals.get("IDR") / 100,
        contact: { name: name.join(" "), email, phone: phone || null, guests, accommodation: unit.name, method,
          addOns: selected.map(({ id, name, packageName, date }) => ({ name, packageName, date, quantity: quantities[id] })) },
      }),
    });
    if (!response.ok) return { error };
    const reference = await response.json();
    return typeof reference === "string" ? { reference } : { error };
  } catch {
    return { error };
  }
}
