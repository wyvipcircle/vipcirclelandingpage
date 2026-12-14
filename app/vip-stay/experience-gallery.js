"use client";

import { useState } from "react";
import { StayIcon } from "../stay-icon";

export function ExperienceGallery({ photos, name, illustrative }) {
  const [active, setActive] = useState(0);
  if (!photos.length) return null;

  return <figure className="activity-gallery" aria-label={`${name} gallery`}>
    <div className="activity-gallery-main">
      <img src={photos[active]} alt={`Experience photo ${active + 1} of ${photos.length}`} />
      {photos.length > 1 && <div className="activity-gallery-arrows">
        <button className="trip-icon-button" type="button" aria-label="Previous photo"
          onClick={() => setActive((active + photos.length - 1) % photos.length)}><StayIcon name="left" /></button>
        <button className="trip-icon-button" type="button" aria-label="Next photo"
          onClick={() => setActive((active + 1) % photos.length)}><StayIcon name="right" /></button>
      </div>}
    </div>
    {photos.length > 1 && <div className="activity-gallery-thumbs" role="group" aria-label="Gallery thumbnails">
      {photos.slice(1).map((photo, index) => <button key={photo} type="button"
        aria-label={`View photo ${index + 2}`} aria-pressed={active === index + 1} onClick={() => setActive(index + 1)}>
        <img src={photo} alt="" loading="lazy" />
      </button>)}
    </div>}
    {illustrative && <figcaption>{typeof illustrative === "string" ? illustrative : "Illustrative images"}</figcaption>}
  </figure>;
}

