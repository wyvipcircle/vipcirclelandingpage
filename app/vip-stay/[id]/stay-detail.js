import "leaflet/dist/leaflet.css";
import { loadVendorDemoPins } from "../../cms/managed-catalog";
import { CampaignAvailability, RecommendedBy } from "../../r/[code]/recommended-by";
import { ReferralVisit } from "../../r/[code]/referral-visit";
import { baliToday } from "../../r/stay-data";
import { Header } from "../../interactions";
import { PublicPage } from "../../site";
import { StayIcon } from "../../stay-icon";
import { activityPackages } from "../activity-packages";
import { bookingSelection } from "../booking-selection";
import { ListingFacts } from "../listing-card";
import { countryName } from "../listings";
import { stayExchangeRates } from "../exchange-rates";
import { indicativePmsQuote } from "../pms-pricing";
import { money, startingStayRate } from "../pricing";
import { stayLifestyleActivities } from "../stay-lifestyle";
import { propertyPreview } from "../property-preview";
import { mapPoint, stayTrip, tripOptions } from "../trip";
import { BookingForm } from "./booking-form";
import { PropertyAmenities } from "./property-amenities";
import { PropertyGallery } from "./property-gallery";
import "./property.css";

export async function StayDetail({ stay, query, campaign }) {
  const { id, name, photo, country, location } = stay;
  const place = location || countryName(country);
  const trip = stayTrip(stay);
  const preview = propertyPreview(stay);
  const pmsPricing = stay.rateSource === "pms";
  const indicative = pmsPricing ? await indicativePmsQuote(stay) : null;
  const nightlyRate = pmsPricing ? (indicative ? money(indicative) : "") : startingStayRate(stay);
  const maxGuests = indicative?.maxGuests;
  const bookingStay = pmsPricing ? {
    ...stay, rate: "",
    guests: Number.isInteger(maxGuests) && maxGuests > 0 ? String(Math.min(Number(stay.guests) || 100, maxGuests)) : stay.guests,
  } : stay;
  const options = tripOptions(bookingStay, trip);
  const units = [...options.units, ...(options.wholeProperty ? [] : preview?.units ?? [])].map((unit) => ({
    ...unit, photo: unit.photo || photo,
  }));
  const vendorMapDemo = query.vendorMap === "demo";
  const activities = await stayLifestyleActivities([...options.activities, ...(preview?.activities ?? [])],
    vendorMapDemo ? await loadVendorDemoPins() : undefined);
  const exchangeRates = await stayExchangeRates([
    ...units.map(({ rate }) => rate), ...activities.flatMap((item) => activityPackages(item).map(({ rate }) => rate)),
  ]);
  const initial = bookingSelection(query, activities);
  const photos = [...new Map([
    ...(photo ? [[photo, { src: photo, alt: name }]] : []),
    ...(preview?.gallery ?? []).map((item) => [item.photo, { src: item.photo, alt: item.name }]),
    ...trip.gallery.filter((item) => item?.photo && item.photo !== photo).map((item) => [item.photo, { src: item.photo, alt: item.name || name }]),
  ]).values()];
  const amenities = [...trip.amenities.filter((item) => item?.name), ...(preview?.amenities ?? [])];
  const villaPin = mapPoint(trip.coordinates);
  const villa = { name, location: place, position: villaPin || (vendorMapDemo ? [-8.513, 115.264] : null),
    approximate: trip.approximate, demoOrigin: vendorMapDemo && !villaPin, demoMode: vendorMapDemo };
  const points = [{ id: "property", name, coordinates: trip.coordinates }, ...activities.filter((item) => !item.vendor)].flatMap((item) => {
    const position = mapPoint(item.coordinates);
    return position ? [{ id: item.id, name: item.name, position, photo: item.photo }] : [];
  });

  return (
    <PublicPage>
      <div className="direct-stay-header"><Header current="/vip-stay" /></div>
      {campaign?.bookable && <ReferralVisit code={campaign.code} type="stay" />}
      <article className="direct-stay wide">
        <PropertyGallery photos={photos} name={name} />
        <BookingForm key={id} id={id} today={baliToday()} units={units} wholeProperty={options.wholeProperty} activities={activities} initial={initial}
          exchangeRates={exchangeRates} campaign={campaign?.code} bookable={campaign?.bookable} points={points} villa={villa} approximate={trip.approximate} location={place ? `${name}, ${place}` : null}>
          <div className="property-intro">
            <div>
              <p className="eyebrow">VIP Stay{stay.type && stay.type !== "Villa" ? ` · ${stay.type}` : ""}</p>
              <h1>{name}</h1>
              {place && <p className="listing-location"><StayIcon name="pin" />{place}</p>}
              {nightlyRate && <p className="property-nightly-rate">
                <span>{pmsPricing ? "Indicative" : "From"}</span> {nightlyRate} <span>/ night</span>
              </p>}
              {!nightlyRate && stay.rateSource === "pms" && <p className="property-nightly-rate">Rate on request</p>}
            </div>
            <a className="button button-primary" href="#trip-cart">Plan your stay <StayIcon name="arrow" /></a>
          </div>
          {campaign && <>
            <RecommendedBy creator={campaign.creators.find(({ featured }) => featured)} poster={photos[0]?.src} />
            <CampaignAvailability campaign={campaign} today={baliToday()} />
          </>}
          <section className="trip-section property-about" aria-labelledby="property-about-title">
            <h2 id="property-about-title">About the property</h2>
            {trip.description && <p className="trip-body-copy">{trip.description}</p>}
            <ListingFacts stay={bookingStay} />
          </section>
          {amenities.length > 0 && <PropertyAmenities amenities={amenities} />}
        </BookingForm>
      </article>
    </PublicPage>
  );
}
