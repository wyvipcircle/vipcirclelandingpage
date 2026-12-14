"use client";

import { useEffect, useRef, useState } from "react";
import { StayIcon } from "../../stay-icon";
import { activityGallery } from "../activity-gallery";
import { activityPackages } from "../activity-packages";
import { ActivityCalendar } from "../activity-calendar";
import { activityDateInTrip } from "../booking-selection";

function ExperienceGallery({ photos, name, illustrative }) {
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
    {illustrative && <figcaption>Illustrative images</figcaption>}
  </figure>;
}

export function ActivityDialog({ activity, today, checkIn, checkOut, initial, options, onOptionChange, onShowMap, onClose, onAdd }) {
  const dialog = useRef(null);
  const firstDate = checkIn > today ? checkIn : today;
  const [date, setDate] = useState(initial?.date ?? "");
  const [packageId, setPackageId] = useState(initial?.packageId ?? "");
  const packages = activityPackages(activity);
  const gallery = activityGallery(activity, packages);

  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    return () => { if (modal.open) modal.close(); };
  }, []);

  const validDate = date && activityDateInTrip(date, today, checkIn, checkOut);

  return <dialog className="activity-dialog" ref={dialog} aria-labelledby="activity-dialog-title" onCancel={(event) => {
    event.preventDefault();
    onClose();
  }}>
    <header>
      <div><p className="eyebrow">{activity.reviewOnly ? "Trip extras" : "VIP Lifestyle"}</p><h2 id="activity-dialog-title">{activity.name}</h2></div>
      <button type="button" className="trip-icon-button" aria-label="Close package chooser" onClick={onClose}><StayIcon name="close" /></button>
    </header>
    <div className="activity-dialog-content">
      <ExperienceGallery key={activity.id} name={activity.name} {...gallery} />
      {options?.length > 1 && <label className="activity-option">
        Experience
        <select value={activity.id} onChange={(event) => {
          const selection = onOptionChange(event.target.value);
          setDate(selection?.date ?? "");
          setPackageId(selection?.packageId ?? "");
        }}>
          {options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
        </select>
      </label>}
      {onShowMap && <a href="#experience-map" className="trip-map-link" onClick={onShowMap}>
        <StayIcon name="pin" /> Show on map
      </a>}
      <section className="activity-date-section" aria-labelledby="activity-date-title">
        <h3 id="activity-date-title">Choose a date</h3>
        {activity.note && <p className="trip-body-copy">{activity.note}</p>}
        <ActivityCalendar key={activity.id} firstDate={firstDate} lastDate={checkOut} date={date} onChange={setDate} />
      </section>
      <fieldset className="activity-packages" disabled={!validDate}>
        <legend>Choose a package</legend>
        {!validDate && <p>Select a date to choose a package.</p>}
        <div className="activity-package-list">
        {packages.map((option, index) => <label className="activity-package photo-card" key={option.id}>
          <input type="radio" name="activity-package" value={option.id} checked={packageId === option.id} onChange={() => setPackageId(option.id)} />
          <img src={option.image || gallery.photos[index % gallery.photos.length] || "/media/lifestyle-excursions.webp"} alt="" />
          <span className="activity-package-copy">
            <strong>{option.name}</strong>{option.rate && <span>{option.rate}</span>}
            <span className="activity-include-label">Includes</span>
            <span role="list">{option.includes.map((item) => <span role="listitem" key={item}>• {item}</span>)}</span>
          </span>
        </label>)}
        </div>
      </fieldset>
    </div>
    <footer>
      <button type="button" className="button button-primary" disabled={!validDate || !packageId} onClick={() => onAdd({ date, packageId })}>
        {initial ? "Save package" : "Add to trip"} <StayIcon name="arrow" />
      </button>
    </footer>
  </dialog>;
}
