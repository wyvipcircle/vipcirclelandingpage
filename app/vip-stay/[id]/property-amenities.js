"use client";

import { useRef } from "react";
import { StayIcon } from "../../stay-icon";
import { AmenityIcon } from "./amenity-icon";

const visibleCount = 9;

function AmenityList({ names, className }) {
  return <ul className={className}>
    {names.map((name, index) => <li key={index} className="property-amenity">
      <AmenityIcon name={name} />
      <strong>{name}</strong>
    </li>)}
  </ul>;
}

export function PropertyAmenities({ names }) {
  const dialog = useRef(null);

  return <section className="trip-section" aria-labelledby="property-amenities-title">
    <h2 id="property-amenities-title">What you get</h2>
    <AmenityList names={names.slice(0, visibleCount)} className="property-amenities" />
    {names.length > visibleCount && <>
      <button type="button" className="button property-amenities-open" aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}>
        View all {names.length} facilities <StayIcon name="arrow" />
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
        <AmenityList names={names} className="property-amenities-full" />
      </dialog>
    </>}
  </section>;
}
