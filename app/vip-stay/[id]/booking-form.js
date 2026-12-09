"use client";

import { useCallback, useRef, useState } from "react";
import { Arrow } from "../../interactions";
import { StayIcon } from "../../stay-icon";
import { requestStay } from "../booking-action";
import { MAX_ADD_ON_QUANTITY } from "../trip";
import { LifestyleMap } from "./lifestyle-map";

const dateDisplay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function BookingDate({ label, name, min, value, onChange }) {
  return <label>
    {label}
    <span className="booking-date-control" data-empty={!value || undefined}>
      <span className="booking-date-value" aria-hidden="true">
        {value ? dateDisplay.format(new Date(`${value}T00:00:00Z`)) : "Choose date"}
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
    {activities.filter(({ id }) => quantities[id]).map(({ id, name, rate }) => (
      <li key={id}>
        <span>{name} <small className="trip-summary-quantity">× {quantities[id]}</small></span>
        {rate && <small>{rate}</small>}
      </li>
    ))}
  </ul>;
}

export function BookingForm({ id, name, today, units, activities, points, approximate, location, children }) {
  const [unitId, setUnitId] = useState(units.find((item) => item.id === "stay")?.id ?? (units.length === 1 ? units[0].id : ""));
  const [quantities, setQuantities] = useState({});
  const [active, setActive] = useState(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [plan, setPlan] = useState(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState(null);
  const busy = useRef(false);
  const checkout = useRef(null);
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
  const count = (unit ? 1 : 0) + activities.filter((item) => quantities[item.id]).length;
  const sampleTrip = unit?.preview || activities.some((item) => item.preview && quantities[item.id]);
  const maxGuests = Number(unit?.guests) || 100;

  function adjust(activity, change) {
    setQuantities((current) => ({
      ...current,
      [activity]: Math.min(MAX_ADD_ON_QUANTITY, Math.max(0, (current[activity] ?? 0) + change)),
    }));
  }

  function review(event) {
    event.preventDefault();
    if (!unit || busy.current) return;
    const form = new FormData(event.currentTarget);
    const arrival = form.get("checkIn");
    const departure = form.get("checkOut");
    if (departure <= arrival) {
      const input = event.currentTarget.elements.checkOut;
      input.setCustomValidity("Choose a check-out date after check-in.");
      input.reportValidity();
      return;
    }
    setResult(null);
    setPlan({ checkIn: arrival, checkOut: departure, guests: form.get("guests") });
    checkout.current.showModal();
  }

  async function submit(event) {
    event.preventDefault();
    if (busy.current || result?.success || sampleTrip) return;
    busy.current = true;
    setPending(true);
    setResult(null);
    const form = new FormData(event.currentTarget);
    for (const [key, value] of Object.entries(plan)) form.set(key, value);
    form.set("unit", unitId);
    for (const activity of activities) {
      if (quantities[activity.id]) form.set(activity.id, String(quantities[activity.id]));
    }
    try {
      setResult(await requestStay(id, form));
    } catch {
      setResult({ error: "We couldn’t send your booking request. Please try again." });
    } finally {
      busy.current = false;
      setPending(false);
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
              {item.preview && <small className="trip-sample-label">Sample</small>}
              {item.note && <p>{item.note}</p>}
              {item.guests && <p className="trip-capacity"><StayIcon name="users" /> Up to {item.guests} guests</p>}
            </div>
            <div className="trip-unit-action">
              <p>{item.rate ? <>From {item.rate} <small>/ night</small></> : "Rate on request"}</p>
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
                {item.preview && <small className="trip-sample-label">Sample</small>}
                {item.note && <p>{item.note}</p>}
                {points.some((point) => point.id === item.id) && <a href="#experience-map" className="trip-map-link"
                  onClick={(event) => {
                    if (window.matchMedia("(min-width: 1200px)").matches) event.preventDefault();
                    setActive(item.id);
                  }}><StayIcon name="pin" /> Show on map</a>}
              </div>
              <div className="trip-activity-action">
                <p>{item.rate || "Rate on request"}</p>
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
        <h2 id="trip-cart-title">Your trip</h2>
        <div aria-live="polite">
          {count > 0 ? <CheckoutItems unit={unit} activities={activities} quantities={quantities} />
            : <p>Choose a stay to start your booking.</p>}
        </div>
        {result?.success ? <p role="status">Request received. We’ll email you about availability and rates.</p> : (
          <form method="post" onSubmit={review}>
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
            <label>Guests<input type="number" name="guests" min="1" max={maxGuests} key={maxGuests} defaultValue={Math.min(2, maxGuests)} required /></label>
            <button className="button button-primary" type="submit" disabled={!unit}>Review booking <Arrow /></button>
            <p className="trip-payment-note">We’ll confirm availability and rates by email. No payment is due now.</p>
          </form>
        )}
      </div>
    </aside>
    <a className="trip-mobile-cart" href="#trip-cart">Your trip <span>{count} {count === 1 ? "item" : "items"} <StayIcon name="arrow" /></span></a>

    <dialog className="trip-checkout-dialog" ref={checkout} aria-labelledby="trip-checkout-title"
      onCancel={(event) => { if (busy.current) event.preventDefault(); }}>
      <div className="direct-booking">
        <form method="dialog" className="trip-checkout-close">
          <button type="submit" className="trip-icon-button" aria-label="Close booking review" disabled={pending}><StayIcon name="close" /></button>
        </form>
        <h2 id="trip-checkout-title">{result?.success ? "Request received" : "Review your trip"}</h2>
        <p>{name}</p>
        {plan && <>
          <p>{dateDisplay.formatRange(new Date(`${plan.checkIn}T00:00:00Z`), new Date(`${plan.checkOut}T00:00:00Z`))} · {plan.guests} {plan.guests === "1" ? "guest" : "guests"}</p>
          <CheckoutItems unit={unit} activities={activities} quantities={quantities} />
        </>}
        {sampleTrip ? <p>Preview only. To send a booking request, choose a published stay option and remove sample add-ons.</p> : result?.success ? <p role="status">The VIPCIRCLE team will email you to confirm availability and rates for your stay and add-ons.</p> : (
          <form method="post" onSubmit={submit} aria-busy={pending}>
            <label>Full name<input name="name" autoComplete="name" maxLength={120} required /></label>
            <label>Email<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>
            {result?.error && <p className="form-error" role="alert">{result.error}</p>}
            <button className="button button-primary" type="submit" disabled={pending}>
              {pending ? "Sending…" : "Send booking request"} <Arrow />
            </button>
          </form>
        )}
      </div>
    </dialog>
  </div>;
}
