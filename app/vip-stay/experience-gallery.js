"use client";

import { useState } from "react";
import { StayIcon } from "../stay-icon";

const thumbnailLimit = 5;

export function ExperienceGallery({ photos, name, illustrative }) {
  const [active, setActive] = useState(0);
  if (!photos.length) return null;
  const extraPhotos = Math.max(0, photos.length - thumbnailLimit);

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
      {photos.slice(0, thumbnailLimit).map((photo, index) => {
        const showCount = index === thumbnailLimit - 1 && extraPhotos > 0;
        return <button key={photo} type="button"
          aria-label={showCount ? `View ${extraPhotos} more ${extraPhotos === 1 ? "photo" : "photos"}` : `View photo ${index + 1}`}
          aria-pressed={showCount ? active >= index : active === index}
          onClick={() => setActive(showCount ? thumbnailLimit : index)}>
          <img src={photo} alt="" loading="lazy" />
          {showCount && <span className="activity-gallery-extra" aria-hidden="true">+{extraPhotos}</span>}
        </button>;
      })}
    </div>}
    {illustrative && <figcaption>{typeof illustrative === "string" ? illustrative : "Illustrative images"}</figcaption>}
  </figure>;
}

