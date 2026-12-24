import Link from "next/link";
import { displayRate } from "./pricing";
import { StayIcon } from "../stay-icon";

export function ListingFacts({ stay, compact = false }) {
  const { bedrooms, bathrooms, area } = stay;
  const bathLabel = compact ? "bathroom" : "bath";
  const facts = [
    ["bed", bedrooms, Number(bedrooms) === 1 ? " bedroom" : " bedrooms"],
    ["bath", bathrooms, ` ${bathLabel}${Number(bathrooms) === 1 ? "" : "s"}`],
    ["area", area, " m²"],
    ...(!compact ? [["users", stay.guests, Number(stay.guests) === 1 ? " guest" : " guests"]] : []),
  ];
  if (!facts.some(([, value]) => value)) return null;
  return <ul className="listing-facts">
    {facts.filter(([, value]) => value).map(([icon, value, unit]) => (
      <li key={icon}><StayIcon name={icon} />{value}{unit}</li>
    ))}
  </ul>;
}

export function ListingCard({ stay }) {
  const { id, photo, name } = stay;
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
        {stay.type && stay.type !== "Villa" && <p className="eyebrow">{stay.type}</p>}
        <ListingFacts stay={stay} compact />
        <h3>{name}</h3>
        {displayRate(stay.rate) && <p className="listing-nightly-rate"><span>{stay.rateSource === "pms" ? "Indicative" : "From"}</span> {stay.rate} <span>/ night</span></p>}
      </div>
    </article>
  );
}
