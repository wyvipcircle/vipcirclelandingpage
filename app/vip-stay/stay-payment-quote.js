import "server-only";

import { stayCampaignForProperty } from "../r/campaign-data";
import { getContent } from "../cms/store";
import { baliToday } from "../r/stay-data";
import { activityPrice, bookedActivity } from "./activity-packages";
import { activityDateInTrip, activityQuantityLimit, bookingDate, bookingSelection } from "./booking-selection";
import { stayExchangeRates } from "./exchange-rates";
import { pmsStayPrice } from "./pms-pricing";
import { linePrice, priceInIdr, priceTotals } from "./pricing";
import { propertyPreview } from "./property-preview";
import { stayLifestyleActivities } from "./stay-lifestyle";
import { tripOptions } from "./trip";

export async function stayPaymentQuote(id, selection, { verifyQuote = false, allowSampleOffers = false } = {}) {
  const { showcaseCards } = await getContent("vip-stay");
  const property = showcaseCards.find((item) => item.id === id);
  if (!property) return { error: "This property is no longer listed." };
  const campaign = selection.campaign === undefined ? null : await stayCampaignForProperty(selection.campaign, property);
  if (selection.campaign !== undefined && !campaign?.bookable) return { error: "This campaign is unavailable. Return to its booking page to try again." };
  const options = tripOptions(property);
  const preview = propertyPreview(property);
  const unit = [...options.units, ...(options.wholeProperty ? [] : preview?.units ?? [])].find((item) => item.id === (options.wholeProperty ? "stay" : selection.unitId));
  const activities = await stayLifestyleActivities([...options.activities, ...(preview?.activities ?? [])]);
  const query = { unit: unit?.id, checkIn: selection.checkIn, checkOut: selection.checkOut, guests: String(selection.guests) };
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
  if (!allowSampleOffers && selected.some((item) => item.sampleOffer)) {
    return { error: "This package is unavailable for this checkout." };
  }
  const nights = (bookingDate(checkOut) - bookingDate(checkIn)) / 86400000;
  const stayPrice = property.rateSource === "pms"
    ? await pmsStayPrice(property, { checkIn, checkOut, guests })
    : linePrice(unit.rate, nights);
  if (property.rateSource === "pms" && !stayPrice) {
    return { error: "The PMS has no bookable price for these dates. Choose different dates or contact VIP Circle." };
  }
  const original = [stayPrice, ...selected.map((item) => activityPrice(item, quantities[item.id]))];
  const rates = await stayExchangeRates(original.filter(Boolean).map(({ currency }) => `${currency} 1`));
  const prices = original.map((price) => priceInIdr(price, rates));
  const totals = priceTotals(prices);
  if (prices.some((price) => !price) || totals.size !== 1 || !totals.has("IDR") || totals.get("IDR") % 100 !== 0) {
    return { error: "A complete IDR price is required to continue to payment." };
  }
  const total = totals.get("IDR");
  if ((verifyQuote || property.rateSource === "pms" || original.some((price) => price.currency !== "IDR")) && selection.quoteIdr !== total / 100) {
    return { error: "The IDR estimate has changed. Refresh the booking summary before continuing." };
  }
  return { property, unit, campaign, checkIn, checkOut, guests, selected, quantities, prices, total };
}
