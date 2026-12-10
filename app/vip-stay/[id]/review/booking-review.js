"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { StayIcon } from "../../../stay-icon";
import { requestStay } from "../../booking-action";
import { bookingDate, bookingDateFormat, stayBookingHref } from "../../booking-selection";
import { MAX_ADD_ON_QUANTITY } from "../../trip";
import { BookingAttribution, CheckInChoice } from "./review-options";

function linePrice(rate, quantity) {
  const match = rate?.trim().match(/^([A-Z]{3})\s+((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)(?:\s*\/\s*\w[\w -]*)?$/);
  if (!match) return null;
  const [, currency, amount] = match;
  const cents = Math.round(Number(amount.replaceAll(",", "")) * 100) * quantity;
  return Number.isSafeInteger(cents) ? { currency, cents } : null;
}

function money({ currency, cents }) {
  return `${currency} ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(cents / 100)}`;
}

export function BookingReview({ id, name, place, photo, unit, activities, selection, creators }) {
  const [quantities, setQuantities] = useState(selection.quantities);
  const [checkInAs, setCheckInAs] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState(null);
  const busy = useRef(false);
  const selected = activities.filter((item) => quantities[item.id]);
  const sample = unit.preview || selected.some((item) => item.preview);
  const nights = (bookingDate(selection.checkOut) - bookingDate(selection.checkIn)) / 86_400_000;
  const lineItems = [
    { id: unit.id, name: unit.name, detail: `${nights} ${nights === 1 ? "night" : "nights"}${unit.rate ? ` × ${unit.rate}` : ""}`, price: linePrice(unit.rate, nights) },
    ...selected.map((item) => ({
      id: item.id, name: item.name, detail: `${quantities[item.id]} × ${item.rate || "Rate on request"}`, price: linePrice(item.rate, quantities[item.id]),
    })),
  ];
  const totals = new Map();
  for (const { price } of lineItems) {
    if (price) totals.set(price.currency, (totals.get(price.currency) ?? 0) + price.cents);
  }
  const hasUnpricedItems = lineItems.some(({ price }) => !price);
  const editHref = stayBookingHref(id, { ...selection, quantities });

  function adjust(key, change) {
    const next = { ...quantities, [key]: Math.min(MAX_ADD_ON_QUANTITY, Math.max(0, (quantities[key] ?? 0) + change)) };
    setQuantities(next);
    window.history.replaceState(null, "", stayBookingHref(id, { ...selection, quantities: next }, true));
  }

  async function submit(event) {
    event.preventDefault();
    if (sample || busy.current || result?.success) return;
    if (!checkInAs) {
      event.currentTarget.querySelector('input[name="checkInAs"]').reportValidity();
      return;
    }
    const form = new FormData(event.currentTarget);
    for (const key of ["checkIn", "checkOut", "guests"]) form.set(key, selection[key]);
    form.set("unit", unit.id);
    for (const item of selected) form.set(item.id, quantities[item.id]);
    busy.current = true;
    setPending(true);
    setResult(null);
    try {
      setResult(await requestStay(id, form));
    } catch {
      setResult({ error: "We couldn’t send your booking request. Please try again." });
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return <>
    <Link className="review-edit" href={editHref}><StayIcon name="left" /> Edit your trip</Link>
    <p className="eyebrow review-label">VIP Stay</p>
    <h1>Your booking</h1>

    <form className="review-layout" onSubmit={submit} aria-busy={pending}>
      <div className="review-details">
        <section className="review-section" aria-labelledby="review-guest-title">
          <h2 id="review-guest-title">Who’s checking in?</h2>
          {result?.success ? <p role="status">Request received. We’ll email you to confirm availability and rates.</p> :
            <CheckInChoice value={checkInAs} onChange={setCheckInAs} disabled={pending} />}
        </section>

        <section className="review-section" aria-labelledby="review-stay-title">
          <h2 id="review-stay-title">Your stay</h2>
          <div className="review-property">
            {photo && <img src={photo} alt="" />}
            <div>
              {place && <p className="listing-location"><StayIcon name="pin" />{place}</p>}
              <h3>{name}</h3>
              <p>{unit.name}{unit.preview ? " · Sample option" : ""}</p>
              {unit.note && <p>{unit.note}</p>}
            </div>
          </div>
          <dl className="review-dates">
            <div><dt>Check-in</dt><dd>{bookingDateFormat.format(bookingDate(selection.checkIn))}</dd></div>
            <div><dt>Check-out</dt><dd>{bookingDateFormat.format(bookingDate(selection.checkOut))}</dd></div>
            <div><dt>Guests</dt><dd>{selection.guests}</dd></div>
          </dl>
        </section>

        {activities.length > 0 && <section className="review-section" aria-labelledby="review-addons-title">
          <h2 id="review-addons-title">VIP Lifestyle add-ons</h2>
          {selected.length > 0 ? <ul className="review-addons">
            {selected.map((item) => <li key={item.id}>
              <div><h3>{item.name}</h3><p>{item.rate || "Rate on request"}{item.preview ? " · Sample" : ""}</p></div>
              {result?.success ? <span>× {quantities[item.id]}</span> :
                <div className="trip-stepper" role="group" aria-label={`Quantity for ${item.name}`}>
                  <button disabled={pending} type="button" aria-label={`Remove one ${item.name}`} onClick={() => adjust(item.id, -1)}>−</button>
                  <span>{quantities[item.id]}</span>
                  <button disabled={pending || quantities[item.id] >= MAX_ADD_ON_QUANTITY} type="button" aria-label={`Add one ${item.name}`} onClick={() => adjust(item.id, 1)}>+</button>
                </div>}
            </li>)}
          </ul> : <p>No add-ons in your booking yet.</p>}
          {!result?.success && activities.some((item) => !quantities[item.id]) && <div className="review-extras">
            {activities.filter((item) => !quantities[item.id]).map((item) => <article className="review-extra" key={item.id}>
              <div className="photo-card">
                {(item.photo || photo) && <img src={item.photo || photo} alt="" loading="lazy" />}
                <h3>{item.name}</h3>
              </div>
              <div className="review-extra-action">
                <p>{item.rate || "Rate on request"}{item.preview ? " · Sample" : ""}</p>
                <button disabled={pending} type="button" aria-label={`Add ${item.name}`} onClick={() => adjust(item.id, 1)}>Add +</button>
              </div>
            </article>)}
          </div>}
        </section>}
      </div>

      <aside className="review-summary" aria-labelledby="review-price-title">
        <h2 id="review-price-title">Price details</h2>
        {!result?.success && <BookingAttribution creators={creators} disabled={pending} />}
        <ul className="review-price-items" aria-live="polite">
          {lineItems.map(({ id, name, detail, price }) => <li key={id}>
            <div><strong>{name}</strong><p>{detail}</p></div>
            <span>{price ? money(price) : "On request"}</span>
          </li>)}
        </ul>
        <div className="review-total">
          <strong>{totals.size && hasUnpricedItems ? "Estimated subtotal" : "Estimated total"}</strong>
          <div>{totals.size ? [...totals].map(([currency, cents]) => <p key={currency}>{money({ currency, cents })}</p>) : <p>On request</p>}</div>
        </div>
        {hasUnpricedItems && totals.size > 0 && <p className="review-payment-note">Items with rates on request are excluded from the estimate.</p>}
        {sample ? <p className="review-payment-note">Sample selection for preview. Choose published options to send a booking request.</p> : <>
          {result?.error && <p className="form-error" role="alert">{result.error}</p>}
          {!result?.success && <button type="submit" className="button review-send" disabled={pending}>
            {pending ? "Sending…" : "Send booking request"} <StayIcon name="arrow" />
          </button>}
          <p className="review-payment-note">Availability and final rates are confirmed by email. No payment is due now.</p>
        </>}
      </aside>
    </form>
  </>;
}
