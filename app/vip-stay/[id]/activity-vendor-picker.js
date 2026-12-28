"use client";

import { useMemo } from "react";
import { StayIcon } from "../../stay-icon";
import { mapPoint } from "../trip";
import { activityGallery } from "../activity-gallery";
import { activityPackages } from "../activity-packages";
import { ExperienceGallery } from "../experience-gallery";
import { LifestyleMap } from "./lifestyle-map";

const radians = (degrees) => degrees * Math.PI / 180;

function distanceBetween(origin, destination) {
  if (!origin || !destination) return null;
  const [startLat, startLng] = origin.map(radians);
  const [endLat, endLng] = destination.map(radians);
  const a = Math.sin((endLat - startLat) / 2) ** 2 +
    Math.cos(startLat) * Math.cos(endLat) * Math.sin((endLng - startLng) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function ActivityVendorPicker({ options, villa, selected, onSelect, farthest, onDistanceOrder }) {
  const vendors = useMemo(() => options.map((item) => {
    const position = mapPoint(item.coordinates);
    return {
      ...item, position,
      distance: item.demoArea || item.illustrative ? null : distanceBetween(villa?.position, position),
    };
  }), [options, villa]);
  const points = useMemo(() => [
    ...(villa?.position ? [{ ...villa, id: "property" }] : []),
    ...vendors.filter(({ position }) => position),
  ], [villa, vendors]);
  const destination = vendors.find(({ id }) => id === selected);
  const directions = destination?.position && !destination.demoArea && !destination.illustrative
    ? "https://www.google.com/maps/dir/?" + new URLSearchParams({
      api:"1",destination:destination.position.join(","),travelmode:"driving",
      ...(villa?.position && {origin:villa.position.join(",")}),
    }) : null;
  const gallery = destination && activityGallery(destination, activityPackages(destination));
  const ordered = [...vendors].sort((a, b) => {
    if (a.distance === null) return b.distance === null ? a.name.localeCompare(b.name) : 1;
    if (b.distance === null) return -1;
    return (farthest ? b.distance - a.distance : a.distance - b.distance) || a.name.localeCompare(b.name);
  });

  return <div className="activity-vendor-layout">
    <section className="activity-vendor-map" aria-label="Vendor map">
      {villa && <div className="activity-villa-label">
        <StayIcon name="pin" /><div><strong>{villa.name}</strong>
          <p>{[villa.location,
            villa.approximate ? "Approximate villa location" : !villa.position ? "Villa pin unavailable" : null].filter(Boolean).join(" · ")}</p>
        </div>
      </div>}
      <LifestyleMap points={points} active={selected} onSelect={onSelect} approximate={villa?.approximate}
        location={villa?.location} mapId="activity-vendor-map" eager />
      {villa?.position && vendors.some(({ position }) => position) && <p className="activity-distance-note">
        List distances are straight-line estimates from the villa.
      </p>}
    </section>
    <section className="activity-vendor-list" aria-label="Vendors in this category">
      <div className="activity-vendor-list-heading">
        <h3>{vendors.length} {vendors.length === 1 ? "option" : "options"}</h3>
        {vendors.some(({ distance }) => distance !== null) && <label>
          Sort by distance
          <select value={farthest ? "far" : "near"} onChange={(event) => onDistanceOrder(event.target.value === "far")}>
            <option value="near">Nearest first</option>
            <option value="far">Farthest first</option>
          </select>
        </label>}
      </div>
      {ordered.map((item) => <button type="button" className="activity-vendor-option" key={item.id}
        aria-pressed={selected === item.id} onClick={() => onSelect(item.id)}>
        <span><strong>{item.name}</strong><small>{item.demoArea || item.location || (item.vendor && !item.position ? "Map pin unavailable" : "")}</small></span>
        {item.distance !== null && <small>{item.distance < 0.1 ? "<0.1 km" : `${item.distance.toFixed(1)} km`}</small>}
      </button>)}
    </section>
    {destination && <section className="activity-vendor-profile" aria-labelledby="activity-vendor-profile-title">
      <h3 id="activity-vendor-profile-title">{destination.name}</h3>
      {(destination.demoArea || destination.location) && <p>{destination.demoArea || destination.location}</p>}
      {directions && <a className="activity-directions" href={directions} target="_blank" rel="noreferrer">Open driving directions</a>}
      {gallery.photos.length ? <ExperienceGallery key={destination.id} name={destination.name} {...gallery}/> : <p>No gallery photos available yet.</p>}
      {activityPackages(destination).length === 0 && <p>This vendor has no bookable packages yet. Choose another option to continue.</p>}
    </section>}
  </div>;
}
