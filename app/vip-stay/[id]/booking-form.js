"use client";

import { useCallback, useRef, useState } from "react";
import { Arrow } from "../../interactions";
import { StayIcon } from "../../stay-icon";
import { bookingDate, bookingDateFormat, stayBookingHref } from "../booking-selection";
import { linePrice, money, priceTotals } from "../pricing";
import { MAX_ADD_ON_QUANTITY } from "../trip";
import { LifestyleMap } from "./lifestyle-map";

function BookingDate({ label, name, min, value, onChange }) {
  return <label>
    {label}
    <span className="booking-date-control" data-empty={!value || undefined}>
      <span className="booking-date-value" aria-hidden="true">
        {value ? bookingDateFormat.format(bookingDate(value)) : "Choose date"}
      </span>
      <StayIcon name="calendar" />
      <input type="date" name={name} min={min} required value={value} onChange={onChange} />
    </span>
  </label>;
}

function CheckoutItems({ unit, activities, quantities }) {
  return <ul className="trip-summary-items">
    {unit && <li>
      <span>{unit.name}</span>
      <small>{unit.rate ? `${unit.rate} / night` : "Stay"}</small>
    </li>}
    {activities.map(({ id, name, rate }) => (
      <li key={id}>
        <span>{name} <small className="trip-summary-quantity">× {quantities[id]}</small></span>
        {rate && <small>{rate}</small>}
      </li>
    ))}
  </ul>;
}

export function BookingForm({ id, today, units, activities, initial, points, approximate, location, children }) {
  const [unitId, setUnitId] = useState(initial.unitId || (units.find((item) => item.id === "stay")?.id ?? (units.length === 1 ? units[0].id : "")));
  const [quantities, setQuantities] = useState(initial.quantities);
  const [active, setActive] = useState(null);
  const [checkIn, setCheckIn] = useState(initial.checkIn);
  const [checkOut, setCheckOut] = useState(initial.checkOut);
  const activityList = useRef(null);
  const selectMapPin = useCallback((id) => {
    setActive(id);
    const list = activityList.current;
    if (!list || list.scrollHeight <= list.clientHeight) return;
    const card = list.querySelector(`[data-activity-id="${CSS.escape(id)}"]`);
    if (!card) return;
    const panel = list.getBoundingClientRect();
    const item = card.getBoundingClientRect();
    if (item.top < panel.top || item.bottom > panel.bottom) {
      list.scrollTop += item.top - panel.top;
    }
  }, []);
  const unit = units.find((item) => item.id === unitId);
  const selectedActivities = activities.filter((item) => quantities[item.id]);
  const count = (unit ? 1 : 0) + selectedActivities.length;
  const nights = checkIn && checkOut ? (bookingDate(checkOut) - bookingDate(checkIn)) / 86_400_000 : 0;
  const prices = unit && nights > 0 ? [linePrice(unit.rate, nights), ...selectedActivities.map((item) => linePrice(item.rate, quantities[item.id]))] : [];
  const totals = priceTotals(prices);
  const guests = Math.min(Math.max(1, initial.guests ?? 2), Number(unit?.guests) || 100);

  function adjust(activity, change) {
    setQuantities((current) => ({
      ...current,
      [activity]: Math.min(MAX_ADD_ON_QUANTITY, Math.max(0, (current[activity] ?? 0) + change)),
    }));
  }

  function review(event) {
    const input = event.currentTarget.elements.checkOut;
    if (!unit || checkOut <= checkIn) {
      event.preventDefault();
      input.setCustomValidity("Choose a check-out date after check-in.");
      input.reportValidity();
    }
  }

  return <div className="trip-planner">
    <div className="trip-planner-main">
      {children}
      <section className="trip-section" id="accommodation" aria-labelledby="accommodation-title">
        <p className="eyebrow">Reservations</p>
        <h2 id="accommodation-title">Choose your stay</h2>
        <div className="trip-units" role="group" aria-label="Accommodation options">
          {units.map((item) => <article className="trip-unit" key={item.id}>
            {item.photo && <img src={item.photo} alt="" loading="lazy" />}
            <div>
              <h3>{item.name}</h3>
              {item.note && <p>{item.note}</p>}
              {item.guests && <p className="trip-capacity"><StayIcon name="users" /> Up to {item.guests} guests</p>}
            </div>
            <div className="trip-unit-action">
              {item.rate && <p>{item.rate} <small>/ night</small></p>}
              <button type="button" className="trip-select" aria-label={`Select ${item.name}`} aria-pressed={unitId === item.id}
                onClick={() => setUnitId(unitId === item.id ? "" : item.id)}>
                {unitId === item.id ? <><StayIcon name="check" /> Selected</> : "Select"}
              </button>
            </div>
          </article>)}
        </div>
      </section>

      <section className="trip-section" id="local-experiences" aria-labelledby="local-experiences-title">
        <p className="eyebrow">VIP Lifestyle</p>
        <h2 id="local-experiences-title">Around your stay</h2>
        <p className="trip-body-copy">Explore the area and add experiences to your booking request.</p>
        <div className="trip-explore" data-has-map={points.length > 0 || undefined}>
          <LifestyleMap points={points} active={active} onSelect={selectMapPin} approximate={approximate} location={location} />
          {activities.length === 0 && <p className="trip-body-copy">Add-ons are coming soon for this property.</p>}
          {activities.length > 0 && <div className="trip-activities" ref={activityList} tabIndex={0} role="region" aria-label="Nearby activities">
            {activities.map((item) => <article key={item.id} className="trip-activity" data-activity-id={item.id} data-highlighted={active === item.id || undefined}>
              {item.photo && <img src={item.photo} alt="" loading="lazy" />}
              <div className="trip-activity-copy">
                <h3>{item.name}</h3>
                {item.note && <p>{item.note}</p>}
                {points.some((point) => point.id === item.id) && <a href="#experience-map" className="trip-map-link"
                  onClick={(event) => {
                    if (window.matchMedia("(min-width: 1200px)").matches) event.preventDefault();
                    setActive(item.id);
                  }}><StayIcon name="pin" /> Show on map</a>}
              </div>
              <div className="trip-activity-action">
                {item.rate && <p>{item.rate}</p>}
                {quantities[item.id] ? <div className="trip-stepper" role="group" aria-label={`Quantity for ${item.name}`}>
                  <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => adjust(item.id, -1)}>−</button>
                  <span aria-live="polite">{quantities[item.id]}</span>
                  <button type="button" aria-label={`Add one ${item.name}`} disabled={quantities[item.id] >= MAX_ADD_ON_QUANTITY}
                    onClick={() => adjust(item.id, 1)}>+</button>
                </div> : <button className="trip-select" type="button" aria-label={`Add ${item.name}`} onClick={() => adjust(item.id, 1)}>Add</button>}
              </div>
            </article>)}
          </div>}
        </div>
      </section>
    </div>

    <aside className="trip-booking-rail" id="trip-cart" aria-labelledby="trip-cart-title">
      <div className="direct-booking">
        <h2 id="trip-cart-title">Booking summary</h2>
        <div aria-live="polite">
          {count > 0 ? <CheckoutItems unit={unit} activities={selectedActivities} quantities={quantities} />
            : <p>Choose a stay to start your booking.</p>}
        </div>
        <form action={stayBookingHref(id)} method="get" onSubmit={review}>
            {unit && <input type="hidden" name="unit" value={unit.id} />}
            {selectedActivities.map(({ id }) =>
              <input key={id} type="hidden" name={id} value={quantities[id]} />)}
            <div className="booking-dates">
              <BookingDate label="Check-in" name="checkIn" min={today} value={checkIn} onChange={(event) => {
                setCheckIn(event.target.value);
                event.target.form.elements.checkOut.setCustomValidity("");
              }} />
              <BookingDate label="Check-out" name="checkOut" min={checkIn || today} value={checkOut} onChange={(event) => {
                setCheckOut(event.target.value);
                event.target.setCustomValidity("");
              }} />
            </div>
            <input type="hidden" name="guests" value={guests} />
            {totals.size > 0 && <div className="trip-summary-total" aria-live="polite">
              <span>{prices.some((price) => !price) ? "Estimated subtotal" : "Estimated total"}</span>
              <strong>{[...totals].map(([currency, cents]) => money({ currency, cents })).join(" + ")}</strong>
            </div>}
            <button className="button button-primary" type="submit" disabled={!unit}>Review booking <Arrow /></button>
            <p className="trip-payment-note">We’ll confirm availability and rates by email. No payment is due now.</p>
        </form>
      </div>
    </aside>
    <a className="trip-mobile-cart" href="#trip-cart">Your trip <span>{count} {count === 1 ? "item" : "items"} <StayIcon name="arrow" /></span></a>

  </div>;
}
