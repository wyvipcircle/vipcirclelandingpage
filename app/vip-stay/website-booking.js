"use server";

import { campaignVisit, loadVendorCampaign, stayCampaignForProperty } from "../r/campaign-data";
import { getContent } from "../cms/store";
import { baliToday, tokenPattern } from "../r/stay-data";
import { loadLifestyleCategory } from "../vip-lifestyle/category-data";
import { activityPrice, bookedActivity } from "./activity-packages";
import { activityDateInTrip, activityQuantityLimit, bookingDate, bookingSelection, validBookingDate } from "./booking-selection";
import { stayExchangeRates } from "./exchange-rates";
import { linePrice, priceInIdr, priceTotals } from "./pricing";
import { propertyPreview } from "./property-preview";
import { driverExtra } from "./stay-extras";
import { stayLifestyleActivities } from "./stay-lifestyle";
import { MAX_ADD_ON_QUANTITY, tripOptions } from "./trip";

const campaignUnavailable = { error: "This campaign is unavailable. Return to its booking page to try again." };
const saveError = "We couldn’t save the booking simulation. Please try again.";

function validatedGuest(contact, method, token) {
  if (typeof token !== "string" || !tokenPattern.test(token) || !["Apple Pay", "Link", "Card"].includes(method) || !contact) return null;
  const name = [contact.firstName, contact.lastName].map((part) => typeof part === "string" ? part.trim() : "");
  const email = typeof contact.email === "string" ? contact.email.trim() : "";
  const phone = typeof contact.phone === "string" ? contact.phone.trim() : "";
  if (name.some((part) => !part || part.length > 60) || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      (phone && (phone.length > 30 || !/^\+?[0-9 ()-]+$/.test(phone) || phone.replace(/\D/g, "").length < 6))) return null;
  return { name: name.join(" "), email, phone: phone || null, method };
}

async function recordBooking(details, rpc = "vip_record_website_booking") {
  const base = process.env.VIP_BOOKINGS_SUPABASE_URL;
  const key = process.env.VIP_BOOKINGS_SUPABASE_SECRET_KEY;
  if (!base || !key) return { error: "Booking simulations are currently unavailable." };

  const headers = { apikey: key, "Content-Type": "application/json" };
  if (!key.startsWith("sb_secret_")) headers.Authorization = "Bearer " + key;
  const response = await fetch(new URL(`/rest/v1/rpc/${rpc}`, base), {
    method: "POST", headers, signal: AbortSignal.timeout(8000), cache: "no-store",
    body: JSON.stringify(details),
  });
  if (!response.ok) return { error: saveError };
  const reference = await response.json();
  return typeof reference === "string" ? { reference } : { error: saveError };
}

export async function simulateWebsiteBooking(id, selection, contact, method, token) {
  const guest = validatedGuest(contact, method, token);
  if (!guest || !selection) return { error: "Check the guest name, email and phone number." };

  try {
    const { showcaseCards } = await getContent("vip-stay");
    const property = showcaseCards.find((item) => item.id === id);
    if (!property) return { error: "This property is no longer listed." };
    const campaign = selection.campaign === undefined ? null : await stayCampaignForProperty(selection.campaign, property);
    if (selection.campaign !== undefined && !campaign?.bookable) return campaignUnavailable;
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
        activities.some((item) => {
          const quantity = quantities[item.id];
          const date = addOns[item.id]?.date;
          return quantity && (!date || !activityDateInTrip(date, today, checkIn, checkOut) ||
            quantity > activityQuantityLimit(item, date, checkOut));
        })) {
      return { error: "Review your stay dates, guest count and add-ons before continuing." };
    }
    const selected = activities.filter(({ id }) => quantities[id]).map((item) => bookedActivity(item, addOns[item.id]));
    const nights = (bookingDate(checkOut) - bookingDate(checkIn)) / 86400000;
    const rates = await stayExchangeRates([unit.rate]);
    const original = [linePrice(unit.rate, nights), ...selected.map((item) => activityPrice(item, quantities[item.id]))];
    const prices = original.map((price) => priceInIdr(price, rates));
    const totals = priceTotals(prices);
    if (prices.some((price) => !price) || totals.size !== 1 || !totals.has("IDR") || totals.get("IDR") % 100 !== 0) {
      return { error: "A complete IDR price is required to simulate payment." };
    }
    if (original.some((price) => price.currency !== "IDR") && selection.quoteIdr !== totals.get("IDR") / 100) {
      return { error: "The IDR estimate has changed. Refresh the booking summary before continuing." };
    }
    const click = campaign ? await campaignVisit(campaign.code, "stay") : null;
    if (campaign && !click) return campaignUnavailable;
    return await recordBooking({
      booking_reference: "VC-WEB-" + token, property_name: property.name, arrival: checkIn, departure: checkOut,
      value_idr: totals.get("IDR") / 100,
      contact: { ...guest, guests, accommodation: unit.name, propertyId: property.propertyId,
        ...(click && { campaign: campaign.code, campaignClick: click, accommodationIdr: prices[0].cents / 100 }),
        addOns: selected.map(({ id, name, packageName, date }, index) => ({
          name, packageName, date, quantity: quantities[id], amountIdr: prices[index + 1].cents / 100,
        })) },
    });
  } catch {
    return { error: saveError };
  }
}

export async function simulateLifestyleBooking(categoryId, selection, contact, method, token) {
  const guest = validatedGuest(contact, method, token);
  if (!guest || !selection) return { error: "Check the guest name, email and phone number." };
  const { date, packageId, provider, driverDays = 0, esimRequested = false } = selection;
  if (!Number.isInteger(driverDays) || driverDays < 0 || driverDays > MAX_ADD_ON_QUANTITY || typeof esimRequested !== "boolean") {
    return { error: "Review the selected trip extras." };
  }
  if (!validBookingDate(date) || date < baliToday()) return { error: "Choose a valid experience date." };

  try {
    const vendor = selection.campaign === undefined ? null : await loadVendorCampaign(selection.campaign);
    if (selection.campaign !== undefined && (!vendor?.bookable || vendor.slug !== categoryId)) return campaignUnavailable;
    const listing = vendor ? null : await loadLifestyleCategory(categoryId);
    const offer = (vendor || listing)?.packages.find((item) => item.id === packageId);
    if (!offer || offer.url || (listing?.sample && listing.providers.length && !listing.providers.includes(provider))) {
      return { error: "Choose an available package and provider." };
    }
    const price = linePrice(offer.rate, 1);
    if (price?.currency !== "IDR" || price.cents % 100 !== 0) {
      return { error: "A complete IDR price is required to simulate payment." };
    }
    const experienceValue = price.cents / 100;
    const hasExtras = driverDays > 0 || esimRequested;
    if (hasExtras && selection.quoteIdr !== experienceValue + linePrice(driverExtra.rate, driverDays).cents / 100) {
      return { error: "The booking total has changed. Review the booking summary before continuing." };
    }
    const click = vendor ? await campaignVisit(vendor.code, "vendor") : null;
    if (vendor && !click) return campaignUnavailable;
    const bookingReference = "VC-WEB-" + token;
    const contactDetails = {
      ...guest,
      ...(click && { campaign: vendor.code, campaignClick: click, vendorId: vendor.vendor_id, vendorPackageId: offer.managed ? offer.id : null }),
      addOns: [{
        name: offer.name, provider: listing?.sample ? provider : offer.provider, category: listing?.category.name || vendor.categoryName,
        date, quantity: 1, amountIdr: experienceValue,
      }],
    };
    if (hasExtras) {
      return await recordBooking({
        booking_reference: bookingReference, experience_date: date, experience_value_idr: experienceValue,
        driver_days: driverDays, esim_requested: esimRequested, contact: contactDetails,
      }, "vip_record_website_lifestyle_booking");
    }
    return await recordBooking({
      booking_reference: bookingReference, property_name: null, arrival: date, departure: null,
      value_idr: experienceValue, contact: contactDetails,
    });
  } catch {
    return { error: saveError };
  }
}
