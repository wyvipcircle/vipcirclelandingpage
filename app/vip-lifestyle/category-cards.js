import Link from "next/link";
import { Gallery } from "../interactions";
import { StayIcon } from "../stay-icon";
import { lifestyleCategoryHref } from "./categories";

export function LifestyleCategoryCards({ cards, slider = false }) {
  const links = cards.map(({ id, name, photo }) => (
    <Link className="browse-card experience-card photo-card" key={id} href={lifestyleCategoryHref(id)}>
      <img src={photo} alt="" loading="lazy" />
      <h3>{name}</h3>
      {!slider && <span className="browse-card-icon" aria-hidden="true"><StayIcon name="arrow" /></span>}
    </Link>
  ));

  if (slider) return <div className="browse-experience-slider wide">
    <Gallery className="browse-experience-track" label="VIP Lifestyle categories" manual>{links}</Gallery>
  </div>;

  return <div className="browse-grid browse-experiences wide">{links}</div>;
}
