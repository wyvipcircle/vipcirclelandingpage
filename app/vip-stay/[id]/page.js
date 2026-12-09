import Link from "next/link";
import { notFound } from "next/navigation";
import "leaflet/dist/leaflet.css";
import { getContent } from "../../cms/store";
import { baliToday } from "../../r/stay-data";
import { Header } from "../../interactions";
import { PublicPage } from "../../site";
import { StayIcon } from "../../stay-icon";
import { ListingFacts } from "../listing-card";
import { countryName } from "../listings";
import { previewStartingRate, propertyPreview } from "../property-preview";
import { mapPoint, stayTrip, tripOptions } from "../trip";
import { BookingForm } from "./booking-form";
import { PropertyGallery } from "./property-gallery";
import "./property.css";

async function getStay(id) {
  const { showcaseCards } = await getContent("vip-stay");
  return showcaseCards.find((card) => card.id === id);
}

export async function generateMetadata({ params }) {
  const stay = await getStay((await params).id);
  return {
    title: stay ? `${stay.name} | VIP Stay` : "VIP Stay",
    description: stay ? `Explore ${stay.name}, plan your stay and add local experiences with VIPCIRCLE.` : undefined,
  };
}

export default async function DirectStayPage({ params }) {
  const stay = await getStay((await params).id);
  if (!stay) notFound();
  const { id, name, photo, country, location, rate: nightlyRate } = stay;
  const place = location || countryName(country);
  const back = country ? `/vip-stay?country=${country.toLowerCase()}#stay-showcase` : "/vip-stay#stay-showcase";
  const trip = stayTrip(stay);
  const preview = propertyPreview(stay);
  const sampleRate = nightlyRate ? "" : previewStartingRate(stay);
  const options = tripOptions(stay, trip);
  const units = [...options.units, ...(preview?.units ?? [])];
  const activities = [...options.activities, ...(preview?.activities ?? [])];
  const photos = [...new Map([
    ...(photo ? [[photo, { src: photo, alt: name }]] : []),
    ...(preview?.gallery ?? []).map((item) => [item.photo, { src: item.photo, alt: `Illustrative photo: ${item.name}` }]),
    ...trip.gallery.filter((item) => item?.photo && item.photo !== photo).map((item) => [item.photo, { src: item.photo, alt: item.name || name }]),
  ]).values()];
  const amenities = [...trip.amenities.filter((item) => item?.name), ...(preview?.amenities ?? [])];
  const points = [{ id: "property", name, coordinates: trip.coordinates }, ...activities].flatMap((item) => {
    const position = mapPoint(item.coordinates);
    return position ? [{ id: item.id, name: item.preview ? `${item.name} (preview location)` : item.name, position }] : [];
  });

  return (
    <PublicPage>
      <div className="direct-stay-header"><Header current="/vip-stay" /></div>
      <article className="direct-stay wide">
        <Link className="direct-stay-back" href={back}><StayIcon name="left" /> Browse stays</Link>
        <PropertyGallery photos={photos} name={name} preview={preview?.gallery.length > 0} />
        <BookingForm key={id} id={id} name={name} today={baliToday()} units={units} activities={activities}
          points={points} approximate={trip.approximate} location={place ? `${name}, ${place}` : null}>
          <div className="property-intro">
            <div>
              <p className="eyebrow">VIP Stay</p>
              <h1>{name}</h1>
              {place && <p className="listing-location"><StayIcon name="pin" />{place}</p>}
              {(nightlyRate || sampleRate) && <p className="property-nightly-rate">
                <span>{sampleRate ? "Sample from" : "From"}</span> {nightlyRate || sampleRate} <span>/ night</span>
              </p>}
            </div>
            <a className="button button-primary" href="#accommodation">Plan your stay <StayIcon name="arrow" /></a>
          </div>
          {preview && <p className="property-preview-note">
            Layout preview for Villa Palem. Extra gallery photos, facilities, rates, and map pins are illustrative. Sample options can be added to the cart for preview.
          </p>}
          <section className="trip-section property-about" aria-labelledby="property-about-title">
            <h2 id="property-about-title">About the property</h2>
            {trip.description && <p className="trip-body-copy">{trip.description}</p>}
            <ListingFacts stay={stay} />
          </section>
          {amenities.length > 0 && <section className="trip-section" aria-labelledby="property-amenities-title">
            <h2 id="property-amenities-title">What you get</h2>
            <div className="property-amenities">
              {amenities.map((item, index) => <article key={index} className="property-amenity">
                {(item.photo || (item.name.toLowerCase().includes("pool") && photo)) &&
                  <img src={item.photo || photo} alt="" loading="lazy" />}
                <div>
                  <h3>{item.name}</h3>
                  {item.note && <p>{item.note}</p>}
                  {item.illustrative && <small>Illustrative photo</small>}
                </div>
              </article>)}
            </div>
          </section>}
        </BookingForm>
      </article>
    </PublicPage>
  );
}
