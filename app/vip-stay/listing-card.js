import Link from "next/link";
import { StayIcon } from "../stay-icon";

const featuredFacts = new Map([
  ["villa palem", { bedrooms: "5", bathrooms: "5", area: "960" }],
  ["uluviu", { bedrooms: "6", bathrooms: "7", area: "820" }],
  ["villa bugis", { bedrooms: "4", bathrooms: "4", area: "540" }],
  ["nor hood", { bedrooms: "3", bathrooms: "3", area: "310" }],
]);

export function ListingFacts({ stay, compact = false }) {
  const fallback = compact ? featuredFacts.get(stay.name.trim().toLowerCase()) : null;
  const bedrooms = stay.bedrooms || fallback?.bedrooms;
  const bathrooms = stay.bathrooms || fallback?.bathrooms;
  const bathLabel = compact ? "bathroom" : "bath";
  const facts = [
    ["bed", bedrooms, Number(bedrooms) === 1 ? " bedroom" : " bedrooms"],
    ["bath", bathrooms, ` ${bathLabel}${Number(bathrooms) === 1 ? "" : "s"}`],
    ["area", stay.area || fallback?.area, " m²"],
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
        <ListingFacts stay={stay} compact />
        <h3>{name}</h3>
      </div>
    </article>
  );
}
