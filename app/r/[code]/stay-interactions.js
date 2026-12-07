"use client";

import { useEffect, useRef, useState } from "react";

export function StayGallery({ photos, name }) {
  const gallery = useRef(null);
  if (!photos.length) return null;
  return <section className="stay-gallery-section" aria-label="Property photos">
    <div className={`stay-gallery stay-gallery-${Math.min(photos.length, 4)}`}>
      {photos.slice(0, 4).map((url, index) => <img key={url} src={url} alt={`${name} · photo ${index + 1}`}
        loading={index === 0 ? "eager" : "lazy"} referrerPolicy="no-referrer" />)}
      {photos.length > 1 && <button type="button" className="stay-gallery-button" onClick={() => gallery.current?.showModal()}>
        View all {photos.length} photos
      </button>}
    </div>
    {photos.length > 1 && <dialog className="stay-photo-dialog" ref={gallery} aria-label={`${name} photo gallery`}>
      <div><h2>{name}</h2><form method="dialog"><button type="submit">Close</button></form></div>
      {photos.map((url, index) => <img key={url} src={url} alt={`${name} · photo ${index + 1}`} loading="lazy" referrerPolicy="no-referrer" />)}
    </dialog>}
  </section>;
}

async function sendBooking(code, details) {
  const response = await fetch(`/r/${encodeURIComponent(code)}/booking`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(details),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Booking is temporarily unavailable.");
  return result;
}

export function StayBooking({ code, bookable, canPassDates, maxGuests, today, unavailable }) {
  const visit = useRef(null);
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [checkIn, setCheckIn] = useState("");

  function startVisit() {
    visit.current ||= sendBooking(code, { action: "visit" }).then(({ token }) => token, () => null);
    return visit.current;
  }

  useEffect(() => {
    if (bookable) {
      visit.current ||= sendBooking(code, { action: "visit" }).then(({ token }) => token, () => null);
    }
  }, [bookable, code]);

  async function book(event) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setError("");
    setPending(true);
    const form = new FormData(event.currentTarget);
    try {
      const { destination } = await sendBooking(code, {
        action: "book", token: await startVisit(), checkIn: form.get("checkIn"),
        checkOut: form.get("checkOut"), guests: Number(form.get("guests")),
      });
      window.location.assign(destination);
    } catch (err) {
      setError(err.message);
      setPending(false);
      busy.current = false;
    }
  }

  return <aside className="stay-reserve" id="availability" aria-label="Booking availability">
    <h2>Plan your stay</h2>
    {bookable ? <form onSubmit={book}>
      <p>{canPassDates ? "Choose dates to check live rates and availability with the property." : "Choose dates and check availability on the property’s booking page."}</p>
      {canPassDates && <><div className="stay-date-grid">
        <label>Check-in<input name="checkIn" type="date" min={today} required value={checkIn} onChange={(event) => setCheckIn(event.target.value)} /></label>
        <label>Check-out<input name="checkOut" type="date" min={checkIn || today} required /></label>
      </div><label>Guests<input name="guests" type="number" min="1" max={maxGuests || 100} defaultValue={maxGuests === 1 ? 1 : 2} required /></label></>}
      <button type="submit" className="stay-cta" disabled={pending}>{pending ? "Opening booking page…" : "Check availability"} <span aria-hidden="true">↗</span></button>
      <p className="stay-reserve-note">The property confirms your rate and reservation.</p>
      {error && <p role="alert" className="stay-error">{error}</p>}
    </form> : <p>{unavailable}</p>}
  </aside>;
}
