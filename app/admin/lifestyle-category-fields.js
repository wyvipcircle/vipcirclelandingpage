"use client";

import { useRef, useState } from "react";
import { lifestylePackageFields, maxLifestylePackages } from "../vip-lifestyle/categories";

export function LifestyleCategoryFields({ card }) {
  const [packages, setPackages] = useState(() => (card?.packages ?? []).map((values, id) => ({ id, values })));
  const nextId = useRef(packages.length);

  return <>
    <label>Category introduction
      <textarea name="lifestyle-description" defaultValue={card?.description} rows={3} maxLength={500} />
    </label>
    <label>Local providers
      <textarea name="vendors" defaultValue={card?.vendors} rows={4} maxLength={4000} />
      <small>Enter one provider name per line. Leave empty for categories without published providers.</small>
    </label>
    <label>Vendor map locations
      <textarea name="lifestyle-locations" defaultValue={card?.vendorLocations} rows={4} maxLength={6000} />
      <small>One per line, using Vendor name | latitude, longitude. Only add locations verified for that vendor.</small>
    </label>
    <details className="cms-fields">
      <summary>Packages</summary>
      <div>
        <input type="hidden" name="lifestyle-package-count" value={packages.length} />
        {packages.map(({ id, values }, index) => <details className="cms-fields" key={id}>
          <summary>{values.name || "New package"}</summary>
          <div>
            {lifestylePackageFields.map(({ key, label, max }) => <label key={key}>{label}
              {(key === "description" || key === "includes")
                ? <textarea name={`lifestyle-package-${index}-${key}`} defaultValue={values[key]} rows={3} maxLength={max} />
                : <input name={`lifestyle-package-${index}-${key}`} type={key === "url" ? "url" : "text"} defaultValue={values[key]} maxLength={max} />}
            </label>)}
            <button type="button" className="cms-button" onClick={() => setPackages((rows) => rows.filter((row) => row.id !== id))}>Remove package</button>
          </div>
        </details>)}
        {packages.length < maxLifestylePackages && <button type="button" className="cms-button"
          onClick={() => {
            const id = nextId.current++;
            setPackages((rows) => [...rows, { id, values: {} }]);
          }}>Add package</button>}
      </div>
    </details>
  </>;
}
