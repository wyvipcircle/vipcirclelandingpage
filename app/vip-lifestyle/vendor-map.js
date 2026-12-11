"use client";

import { useState } from "react";
import { LifestyleMap } from "../vip-stay/[id]/lifestyle-map";

export function VendorMap({ points }) {
  const [active, setActive] = useState(null);
  if (!points.length) return null;

  return <section className="lifestyle-packages" aria-labelledby="vendor-locations-title">
    <h2 id="vendor-locations-title">Vendor locations</h2>
    {points.some((point) => point.illustrative) && <p className="lifestyle-directory-note">Illustrative locations for the featured vendor previews.</p>}
    <div className="vendor-map-locations" aria-label="Choose a vendor location">
      {points.map(({ id, name }) => <button className="button" type="button" aria-pressed={active === id}
        key={id} onClick={() => setActive(id)}>{name}</button>)}
    </div>
    <LifestyleMap points={points} active={active} onSelect={setActive} vendors />
  </section>;
}
