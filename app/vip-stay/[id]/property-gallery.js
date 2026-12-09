"use client";

import { useRef, useState } from "react";
import { StayIcon } from "../../stay-icon";

export function PropertyGallery({ photos, name, preview }) {
  const dialog = useRef(null);
  const [index, setIndex] = useState(0);
  if (!photos.length) return null;

  function show(photo) {
    setIndex(photo);
    dialog.current.showModal();
  }

  function step(direction) {
    setIndex((current) => (current + direction + photos.length) % photos.length);
  }

  return <section className="property-gallery" aria-label={`${name} property gallery`}>
    <div className={`property-gallery-grid photos-${Math.min(photos.length, 3)}`}>
      {photos.slice(0, 3).map(({ src, alt }, position) => <button className="property-gallery-photo" key={src}
        type="button" onClick={() => show(position)} aria-label={`View property photo ${position + 1}`}>
        <img src={src} alt={alt} loading={position === 0 ? "eager" : "lazy"} fetchPriority={position === 0 ? "high" : undefined} />
      </button>)}
      {preview && <span className="property-gallery-preview">Includes illustrative photos</span>}
      <button type="button" className="property-gallery-open" onClick={() => show(0)}>
        <StayIcon name="grid" /> {photos.length === 1 ? "View photo" : `View all ${photos.length} photos`}
      </button>
    </div>
    <dialog className="property-gallery-dialog" ref={dialog} aria-label={`${name} photos`} onKeyDown={(event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    }}>
      <div className="property-gallery-toolbar">
        <p>{name}</p>
        <form method="dialog"><button className="trip-icon-button" type="submit" aria-label="Close photos"><StayIcon name="close" /></button></form>
      </div>
      <img src={photos[index].src} alt={photos[index].alt} loading="lazy" />
      {photos.length > 1 && <div className="property-gallery-controls">
        <button className="trip-icon-button" type="button" aria-label="Previous photo" onClick={() => step(-1)}><StayIcon name="left" /></button>
        <span aria-live="polite">{index + 1} / {photos.length}</span>
        <button className="trip-icon-button" type="button" aria-label="Next photo" onClick={() => step(1)}><StayIcon name="right" /></button>
      </div>}
    </dialog>
  </section>;
}
