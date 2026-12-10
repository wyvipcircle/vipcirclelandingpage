"use client";

import { useEffect, useRef, useState } from "react";
import { StayIcon } from "../../stay-icon";
import { activityPackages } from "../activity-packages";
import { activityDateInTrip, bookingDate, bookingDateFormat } from "../booking-selection";

const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const iso = (date) => date.toISOString().slice(0, 10);

export function ActivityDialog({ activity, today, checkIn, checkOut, initial, onClose, onAdd }) {
  const dialog = useRef(null);
  const firstDate = checkIn > today ? checkIn : today;
  const [date, setDate] = useState(initial?.date ?? "");
  const [packageId, setPackageId] = useState(initial?.packageId ?? "");
  const [month, setMonth] = useState(() => bookingDate(`${(initial?.date || firstDate).slice(0, 7)}-01`));
  const packages = activityPackages(activity);

  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    return () => { if (modal.open) modal.close(); };
  }, []);

  function adjacentMonth(offset) {
    return new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + offset, 1));
  }
  const leading = (month.getUTCDay() + 6) % 7;
  const monthDays = new Date(adjacentMonth(1) - 86_400_000).getUTCDate();
  const validDate = date && activityDateInTrip(date, today, checkIn, checkOut);

  return <dialog className="activity-dialog" ref={dialog} aria-labelledby="activity-dialog-title" onCancel={(event) => {
    event.preventDefault();
    onClose();
  }}>
    <header>
      <div><p className="eyebrow">VIP Lifestyle</p><h2 id="activity-dialog-title">{activity.name}</h2></div>
      <button type="button" className="trip-icon-button" aria-label="Close package chooser" onClick={onClose}><StayIcon name="close" /></button>
    </header>
    <div className="activity-dialog-content">
      <section aria-labelledby="activity-date-title">
        <h3 id="activity-date-title">Choose a date</h3>
        <div className="activity-calendar">
          <div className="activity-month">
            <button className="trip-icon-button" type="button" aria-label="Previous month" disabled={iso(month).slice(0, 7) <= firstDate.slice(0, 7)} onClick={() => setMonth(adjacentMonth(-1))}><StayIcon name="left" /></button>
            <strong aria-live="polite">{monthFormat.format(month)}</strong>
            <button className="trip-icon-button" type="button" aria-label="Next month" disabled={Boolean(checkOut) && iso(adjacentMonth(1)) > checkOut} onClick={() => setMonth(adjacentMonth(1))}><StayIcon name="right" /></button>
          </div>
          <div className="activity-days">
            {days.map((day) => <abbr title={day} key={day}>{day}</abbr>)}
            {Array.from({ length: leading }, (_, index) => <span key={`empty-${index}`} />)}
            {Array.from({ length: monthDays }, (_, index) => {
              const day = index + 1;
              const value = `${iso(month).slice(0, 7)}-${String(day).padStart(2, "0")}`;
              return <button type="button" key={day} disabled={!activityDateInTrip(value, today, checkIn, checkOut)}
                aria-label={bookingDateFormat.format(bookingDate(value))} aria-pressed={date === value} onClick={() => setDate(value)}>{day}</button>;
            })}
          </div>
        </div>
      </section>
      <fieldset className="activity-packages" disabled={!validDate}>
        <legend>Choose a package</legend>
        {!validDate && <p>Select a date to choose a package.</p>}
        {packages.map((option) => <label className="activity-package photo-card" key={option.id}>
          <input type="radio" name="activity-package" value={option.id} checked={packageId === option.id} onChange={() => setPackageId(option.id)} />
          <img src={activity.photo || "/media/lifestyle-excursions.webp"} alt="" />
          <span className="activity-package-copy">
            <strong>{option.name}</strong>{option.rate && <span>{option.rate}</span>}
            <span className="activity-include-label">Includes</span>
            <span role="list">{option.includes.map((item) => <span role="listitem" key={item}>• {item}</span>)}</span>
          </span>
        </label>)}
      </fieldset>
    </div>
    <footer>
      <button type="button" className="button button-primary" disabled={!validDate || !packageId} onClick={() => onAdd({ date, packageId })}>
        {initial ? "Save package" : "Add to trip"} <StayIcon name="arrow" />
      </button>
    </footer>
  </dialog>;
}
