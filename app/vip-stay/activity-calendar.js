"use client";

import { useState } from "react";
import { StayIcon } from "../stay-icon";
import { activityDateInTrip, bookingDate, bookingDateFormat } from "./booking-selection";
import "./activity-calendar.css";

const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const iso = (date) => date.toISOString().slice(0, 10);

export function ActivityCalendar({ firstDate, lastDate, date, onChange, caption }) {
  const [month, setMonth] = useState(() => bookingDate(`${(date || firstDate).slice(0, 7)}-01`));

  function adjacentMonth(offset) {
    return new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + offset, 1));
  }
  const leading = (month.getUTCDay() + 6) % 7;
  const monthDays = new Date(adjacentMonth(1) - 86_400_000).getUTCDate();
  return <div className="activity-calendar" data-caption={Boolean(caption) || undefined}>
    <div className="activity-month">
      {caption && <div className="activity-calendar-caption">{caption}</div>}
      <button className="trip-icon-button" type="button" aria-label="Previous month" disabled={iso(month).slice(0, 7) <= firstDate.slice(0, 7)} onClick={() => setMonth(adjacentMonth(-1))}><StayIcon name="left" /></button>
      <strong aria-live="polite">{monthFormat.format(month)}</strong>
      <button className="trip-icon-button" type="button" aria-label="Next month" disabled={Boolean(lastDate) && iso(adjacentMonth(1)) > lastDate} onClick={() => setMonth(adjacentMonth(1))}><StayIcon name="right" /></button>
    </div>
    <div className="activity-days">
      {days.map((day) => <abbr title={day} key={day}>{day}</abbr>)}
      {Array.from({ length: leading }, (_, index) => <span key={`empty-${index}`} />)}
      {Array.from({ length: monthDays }, (_, index) => {
        const day = index + 1;
        const value = `${iso(month).slice(0, 7)}-${String(day).padStart(2, "0")}`;
        return <button type="button" key={day} disabled={!activityDateInTrip(value, firstDate, "", lastDate)}
          aria-label={bookingDateFormat.format(bookingDate(value))} aria-pressed={date === value} onClick={() => onChange(value)}>{day}</button>;
      })}
    </div>
  </div>;
}
