import Link from "next/link";
import { previewStartingRate } from "./property-preview";
import { StayIcon } from "../stay-icon";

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
  return (
    <article className="listing-card photo-card">
      <img src={photo} alt="" loading="lazy" />
      <div className="listing-copy">
        <ListingFacts stay={stay} />
        <h3>{name}</h3>
        {location && <p className="listing-location"><StayIcon name="pin" />{location}</p>}
        <div className="listing-bottom">
          <p className="listing-rate">{rate || sampleRate ? <><small>{sampleRate ? "Sample from" : "From"}</small> {rate || sampleRate}<small> / night</small></> : "Rate on request"}</p>
          <Link href={`/vip-stay/${encodeURIComponent(id)}`} className="listing-link" aria-label={`Request to book ${name}`}>
            <span>Request to book</span><StayIcon name="arrow" />
          </Link>
        </div>
      </div>
    </article>
  );
}
