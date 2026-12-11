import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "../../../cms/store";
import { Header } from "../../../interactions";
import { baliToday } from "../../../r/stay-data";
import { PublicPage } from "../../../site";
import { StayIcon } from "../../../stay-icon";
import { activityDateInTrip, bookingSelection, stayBookingHref } from "../../booking-selection";
import { countryName } from "../../listings";
import { stayLifestyleActivities } from "../../stay-lifestyle";
import { propertyPreview } from "../../property-preview";
import { tripOptions } from "../../trip";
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
  const options = tripOptions(stay);
  const preview = propertyPreview(stay);
  const activities = await stayLifestyleActivities([...options.activities, ...(preview?.activities ?? [])]);
  const units = [...options.units, ...(preview?.units ?? [])];
  const selection = bookingSelection(query, activities);
  const unit = units.find(({ id }) => id === selection.unitId);
  const today = baliToday();
  const valid = unit && selection.checkIn >= today && selection.checkOut > selection.checkIn &&
    selection.guests >= 1 && selection.guests <= (Number(unit.guests) || 100);
  const stale = Object.keys(query).some((key) => {
    if (!/^(activities-|preview-activity-)/.test(key)) return false;
    const id = key.replace(/-(package|date)$/, "");
    return id === key ? !selection.quantities[id] : !selection.addOns[id];
  }) || Object.values(selection.addOns).some(({ date }) => !activityDateInTrip(date, today, selection.checkIn, selection.checkOut));

  return <PublicPage>
    <div className="direct-stay-header"><Header current="/vip-stay" /></div>
    <div className="booking-review wide">
      {valid && !stale ? <BookingReview id={id} name={stay.name} photo={stay.photo}
        place={stay.location || countryName(stay.country)} unit={unit} activities={activities} selection={selection} today={today} creators={creators} />
        : <>
          <h1>Your booking</h1>
          <p className="review-empty">{stale ? "Review your add-on packages and dates before continuing." : "Choose your accommodation, dates, and guest count to review your booking."}</p>
          <Link className="review-edit" href={stayBookingHref(id, selection)}><StayIcon name="left" /> Return to {stay.name}</Link>
        </>}
    </div>
  </PublicPage>;
}
