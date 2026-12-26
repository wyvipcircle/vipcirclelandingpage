import "leaflet/dist/leaflet.css";
import { loadVendorDemoPins } from "../../../cms/managed-catalog";
import { stayCampaignForProperty } from "../../../r/campaign-data";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "../../../cms/store";
import { Header } from "../../../interactions";
import { baliToday } from "../../../r/stay-data";
import { PublicPage } from "../../../site";
import { shopifyTestDepositPercent, shopifyTestEnabled } from "../../../shopify/test-checkout";
import { StayIcon } from "../../../stay-icon";
import { activityDateInTrip, activityQuantityLimit, bookingSelection, stayBookingHref } from "../../booking-selection";
import { activityPackages } from "../../activity-packages";
import { stayExchangeRates } from "../../exchange-rates";
import { countryName } from "../../listings";
import { stayLifestyleActivities } from "../../stay-lifestyle";
import { pmsStayPrice } from "../../pms-pricing";
import { propertyPreview } from "../../property-preview";
import { mapPoint, stayTrip, tripOptions } from "../../trip";
import { BookingReview } from "./booking-review";
import "../property.css";
import "./review.css";

export const metadata = { title: "Review your booking | VIP Stay", robots: { index: false } };

export default async function ReviewPage({ params, searchParams }) {
  const { id } = await params;
  const [{ showcaseCards }, community] = await Promise.all([getContent("vip-stay"), getContent("vip-community")]);
  const creators = community.showcaseCards.map(({ id, name, photo }) => ({ id, name, photo }));
  const stay = showcaseCards.find((card) => card.id === id);
  if (!stay) notFound();

  const query = await searchParams;
  const campaign = query.campaign === undefined ? null : await stayCampaignForProperty(query.campaign, stay);
  if (query.campaign !== undefined && !campaign) notFound();
  const options = tripOptions(stay);
  const preview = propertyPreview(stay);
  const vendorMapDemo = query.vendorMap === "demo";
  const activities = await stayLifestyleActivities([...options.activities, ...(preview?.activities ?? [])],
    vendorMapDemo ? await loadVendorDemoPins() : undefined);
  const units = [...options.units, ...(options.wholeProperty ? [] : preview?.units ?? [])];
  const selection = { ...bookingSelection(query, activities), vendorMapDemo };
  if (options.wholeProperty) selection.unitId = "stay";
  const unit = units.find(({ id }) => id === selection.unitId);
  const today = baliToday();
  const valid = (!campaign || campaign.bookable) && unit && selection.checkIn >= today && selection.checkOut > selection.checkIn &&
    selection.guests >= 1 && selection.guests <= (Number(unit.guests) || 100);
  const stale = Object.keys(query).some((key) => {
    if (!/^(activities-|preview-activity-)/.test(key)) return false;
    const id = key.replace(/-(package|date)$/, "");
    return id === key ? !selection.quantities[id] : !selection.addOns[id];
  }) || activities.some((item) => {
    const choice = selection.addOns[item.id];
    if (!choice) return item.reviewOnly && selection.quantities[item.id];
    return !activityDateInTrip(choice.date, today, selection.checkIn, selection.checkOut) ||
      selection.quantities[item.id] > activityQuantityLimit(item, choice.date, selection.checkOut);
  });

  const livePrice = valid && !stale && stay.rateSource === "pms" ? await pmsStayPrice(stay, selection) : null;
  const pmsUnavailable = stay.rateSource === "pms" && !livePrice;
  const exchangeRates = await stayExchangeRates([
    livePrice ? `${livePrice.currency} 1` : unit?.rate, ...activities.flatMap((item) => activityPackages(item).map(({ rate }) => rate)),
  ]);
  const trip = stayTrip(stay);
  const villaPin = mapPoint(trip.coordinates);
  const villa = { name: stay.name, location: stay.location || countryName(stay.country),
    position: villaPin || (vendorMapDemo ? [-8.513, 115.264] : null), approximate: trip.approximate,
    demoOrigin: vendorMapDemo && !villaPin, demoMode: vendorMapDemo };

  return <PublicPage>
    <div className="direct-stay-header"><Header current="/vip-stay" /></div>
    <div className="booking-review wide">
      {valid && !stale && !pmsUnavailable ? <BookingReview id={id} name={stay.name} photo={stay.photo}
        place={villa.location} villa={villa} unit={unit} livePrice={livePrice} activities={activities} selection={selection} exchangeRates={exchangeRates} today={today} creators={creators} campaign={campaign?.code}
        shopifyCheckout={shopifyTestEnabled()} depositPercent={shopifyTestDepositPercent()} recommendedBy={campaign?.creators.find(({ featured }) => featured)?.name} />
        : <>
          <h1>Your booking</h1>
          <p className="review-empty">{campaign && !campaign.bookable ? "Booking is currently unavailable through this campaign." : stale ? "Review your add-on packages and dates before continuing." : valid && pmsUnavailable ? "The PMS has no bookable price for these dates. Choose different dates or contact VIP Circle." : "Choose your accommodation, dates, and guest count to review your booking."}</p>
          <Link className="review-edit" href={stayBookingHref(id, selection, false, campaign?.code)}><StayIcon name="left" /> Return to {stay.name}</Link>
        </>}
    </div>
  </PublicPage>;
}
