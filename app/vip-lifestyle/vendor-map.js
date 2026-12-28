"use client";

import { useMemo, useState } from "react";
import { StayIcon } from "../stay-icon";
import { LifestyleMap } from "../vip-stay/[id]/lifestyle-map";

const baliBounds = [[-8.91, 114.42], [-8.02, 115.72]];

export function VendorMap({ locations, overview = false, wholeIslandPreview = false }) {
  const [active, setActive] = useState(null);
  const points = useMemo(() => locations.filter(({ position }) => position), [locations]);
  const hasPreview = locations.some(({ preview }) => preview);

  return <section className="lifestyle-packages vendor-locations" id="vendor-locations" aria-labelledby="vendor-locations-title">
    <h2 id="vendor-locations-title">Vendor locations</h2>
    {(wholeIslandPreview || hasPreview) && <p className="lifestyle-directory-note">Preview pins are illustrative. Select a pin to inspect it. Directions are available for verified venues.</p>}
    {overview && points.length < locations.length && <p className="lifestyle-directory-note">
      {points.length ? "Some vendors are listed by area. Exact pins will appear when available."
        : "Showing the Bali area. Exact vendor pins will appear when available."}
    </p>}
    <LifestyleMap points={points} active={active} onSelect={setActive} overviewBounds={overview ? baliBounds : undefined} vendors />
    {locations.length > 0 ? <ul className="vendor-map-locations" aria-label="Vendors in this category">
      {locations.map(({ id, name, location, position, mobile, preview }) => {
        const query = position?.join(",") || [name, location || "Bali, Indonesia"].join(", ");
        const href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
        return <li className="vendor-map-location" key={id}>
          <div><strong>{name}</strong>{location && <p>{preview ? "Preview area · " : ""}{location}</p>}</div>
          <div className="vendor-map-actions">
            {position && <button className="button" type="button" aria-pressed={active === id} aria-controls="vendor-map"
              aria-label={`Show ${name} on map`} onClick={() => setActive(id)}><StayIcon name="pin" /> Show pin</button>}
            {position && !preview ? <a href={href} target="_blank" rel="noreferrer" aria-label={`View ${name} on Google Maps`}>
              Google Maps <StayIcon name="external" />
            </a> : <span>{preview ? "Preview pin" : mobile ? "Mobile service" : "Meeting point to confirm"}</span>}
          </div>
        </li>;
      })}
    </ul> : overview && <p className="lifestyle-directory-note">Vendor locations will appear here once published.</p>}
  </section>;
}
