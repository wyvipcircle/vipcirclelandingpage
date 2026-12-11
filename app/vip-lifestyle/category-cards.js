import Link from "next/link";
import { Gallery } from "../interactions";
import { StayIcon } from "../stay-icon";
import { lifestyleCategoryHref } from "./categories";

export function LifestyleCategoryCards({ cards, featured = false }) {
  const links = cards.map(({ id, name, photo }) => (
    <Link className="browse-card experience-card photo-card" key={id} href={lifestyleCategoryHref(id)}>
      <img src={photo} alt="" loading="lazy" />
      <h3>{name}</h3>
      {!featured && <span className="browse-card-icon" aria-hidden="true"><StayIcon name="arrow" /></span>}
    </Link>
  ));

  if (featured) {
    const firstCards = links.slice(0, 8);
    const moreCards = links.slice(8);

    return <div className="home-experiences wide">
      <div className="home-experience-grid">{firstCards}</div>
      {moreCards.length > 0 && <div className="home-experience-more">
        <h3>More experiences</h3>
        <Gallery className="home-experience-track" label="More VIP Lifestyle categories" manual controls>{moreCards}</Gallery>
      </div>}
    </div>;
  }

  return <div className="browse-grid browse-experiences wide">{links}</div>;
}
