"use server";

import { campaignVisit, loadVendorCampaign } from "../r/campaign-data";
import { baliToday, tokenPattern } from "../r/stay-data";
import { loadLifestyleCategory } from "../vip-lifestyle/category-data";
import { bookingGuest } from "./booking-guest";
import { bookingRpc } from "./booking-rpc";
import { validBookingDate } from "./booking-selection";
import { linePrice } from "./pricing";
import { stayPaymentQuote } from "./stay-payment-quote";
import { driverExtra } from "./stay-extras";
import { MAX_ADD_ON_QUANTITY } from "./trip";

const campaignUnavailable = { error: "This campaign is unavailable. Return to its booking page to try again." };
const saveError = "We couldn’t save the booking simulation. Please try again.";

function validatedGuest(contact, method, token) {
  if (typeof token !== "string" || !tokenPattern.test(token) || !["Apple Pay", "Link", "Card"].includes(method) || !contact) return null;
  const guest = bookingGuest(contact);
  return guest && { ...guest, method };
}

async function recordBooking(details, rpc = "vip_record_website_booking") {
  if (!process.env.VIP_BOOKINGS_SUPABASE_URL || !process.env.VIP_BOOKINGS_SUPABASE_SECRET_KEY) {
    return { error: "Booking simulations are currently unavailable." };
  }
  const reference = await bookingRpc(rpc, details);
  return typeof reference === "string" ? { reference } : { error: saveError };
}

export async function simulateWebsiteBooking(id, selection, contact, method, token) {
  const guest = validatedGuest(contact, method, token);
  if (!guest || !selection) return { error: "Check the guest name, email and phone number." };

  try {
    const quote = await stayPaymentQuote(id, selection);
    if (quote.error) return quote;
    const { property, campaign, unit, checkIn, checkOut, guests, selected, quantities, prices, total } = quote;
    const click = campaign ? await campaignVisit(campaign.code, "stay") : null;
    if (campaign && !click) return campaignUnavailable;
    return await recordBooking({
      booking_reference: "VC-WEB-" + token, property_name: property.name, arrival: checkIn, departure: checkOut,
      value_idr: total / 100,
      contact: { ...guest, guests, accommodation: unit.name, propertyId: property.propertyId,
        ...(click && { campaign: campaign.code, campaignClick: click, accommodationIdr: prices[0].cents / 100 }),
        addOns: selected.map(({ id, name, packageName, provider, date }, index) => ({
          name, packageName, provider, date, quantity: quantities[id], amountIdr: prices[index + 1].cents / 100,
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
