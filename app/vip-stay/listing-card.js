import Link from "next/link";
import { previewStartingRate } from "./property-preview";
import { StayIcon } from "../stay-icon";
import { stayTrip } from "./trip";

export function ListingFacts({ stay }) {
  const facts = [
    ["bed", stay.bedrooms, Number(stay.bedrooms) === 1 ? " bedroom" : " bedrooms"],
    ["bath", stay.bathrooms, Number(stay.bathrooms) === 1 ? " bath" : " baths"],
    ["area", stay.area, " m²"],
    ["users", stay.guests, Number(stay.guests) === 1 ? " guest" : " guests"],
  ];
  if (!facts.some(([, value]) => value)) return null;
  return <ul className="listing-facts">
    {facts.filter(([, value]) => value).map(([icon, value, unit]) => (
      <li key={icon}><StayIcon name={icon} />{value}{unit}</li>
    ))}
  </ul>;
}

export function ListingCard({ stay }) {
  const { id, photo, name, location, rate } = stay;
  const sampleRate = rate ? "" : previewStartingRate(stay);
  const { description } = stayTrip(stay);
  return (
    <article className="listing-card">
      <div className="listing-media">
        <div className="listing-cover">
          {photo && <img src={photo} alt="" loading="lazy" />}
        </div>
        <Link href={`/vip-stay/${encodeURIComponent(id)}`} className="listing-link" aria-label={`View ${name}`}>
          <StayIcon name="upRight" />
        </Link>
      </div>
      <div className="listing-copy">
        <ListingFacts stay={stay} />
        <h3>{name}</h3>
        {location && <p className="listing-location"><StayIcon name="pin" />{location}</p>}
        {description && <p className="listing-description">{description}</p>}
        <p className="listing-rate">
          {rate || sampleRate
            ? <><small>{sampleRate ? "Sample from" : "From"}</small> {rate || sampleRate}<small> / night</small></>
            : "Rate on request"}
        </p>
      </div>
    </article>
  );
}
