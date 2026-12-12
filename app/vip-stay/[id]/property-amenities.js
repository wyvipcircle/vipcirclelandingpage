"use client";

import { useRef } from "react";
import { StayIcon } from "../../stay-icon";
import { AmenityIcon } from "./amenity-icon";

const visibleCount = 9;

function AmenityList({ amenities, className }) {
  return <ul className={className}>
    {amenities.map(({ id, name, iconPath }, index) => <li key={id ?? index} className="property-amenity">
      <AmenityIcon name={name} iconPath={iconPath} />
      <strong>{name}</strong>
    </li>)}
  </ul>;
}

export function PropertyAmenities({ amenities }) {
  const dialog = useRef(null);

  return <section className="trip-section" aria-labelledby="property-amenities-title">
    <h2 id="property-amenities-title">What you get</h2>
    <AmenityList amenities={amenities.slice(0, visibleCount)} className="property-amenities" />
    {amenities.length > visibleCount && <>
      <button type="button" className="button property-amenities-open" aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}>
        View all {amenities.length} facilities <StayIcon name="arrow" />
      </button>
      <dialog ref={dialog} className="property-amenities-dialog" aria-labelledby="property-amenities-dialog-title">
        <header>
          <h2 id="property-amenities-dialog-title">All facilities</h2>
          <form method="dialog">
            <button type="submit" className="trip-icon-button" aria-label="Close facilities">
              <StayIcon name="close" />
            </button>
          </form>
        </header>
        <AmenityList amenities={amenities} className="property-amenities-full" />
      </dialog>
    </>}
  </section>;
}
