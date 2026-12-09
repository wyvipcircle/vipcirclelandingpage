import Link from "next/link";
import { StayIcon } from "../stay-icon";
import { lifestyleCategoryHref } from "./categories";

export function LifestyleCategoryCards({ cards }) {
  return <div className="browse-grid browse-experiences wide">
    {cards.map(({ id, name, photo }) => (
      <Link className="browse-card experience-card photo-card" key={id} href={lifestyleCategoryHref(id)}>
        <img src={photo} alt="" loading="lazy" />
        <h3>{name}</h3>
        <span className="browse-card-icon" aria-hidden="true"><StayIcon name="arrow" /></span>
      </Link>
    ))}
  </div>;
}
