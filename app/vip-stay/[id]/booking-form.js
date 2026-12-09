"use client";

import { useState } from "react";
import { Arrow } from "../../interactions";
import { requestStay } from "../booking-action";

export function BookingForm({ id, today, maxGuests }) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState(null);
  const [checkIn, setCheckIn] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setResult(null);
    setPending(true);
    try {
      setResult(await requestStay(id, form));
    } catch {
      setResult({ error: "We couldn’t send your booking request. Please try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="direct-booking" aria-labelledby="booking-title">
      <h2 id="booking-title">Request to book</h2>
      {result?.success ? <p role="status">Request received. The VIPCIRCLE team will email you about availability and rates.</p> : (
        <>
          <p>Send your preferred dates. Our team will follow up by email to confirm availability and rates.</p>
          <form method="post" onSubmit={submit} aria-busy={pending}>
            <div className="booking-dates">
              <label>Check-in<input type="date" name="checkIn" min={today} required value={checkIn} onChange={(event) => setCheckIn(event.target.value)} /></label>
              <label>Check-out<input type="date" name="checkOut" min={checkIn || today} required /></label>
            </div>
            <label>Guests<input type="number" name="guests" min="1" max={maxGuests} defaultValue={Math.min(2, maxGuests)} required /></label>
            <label>Full name<input name="name" autoComplete="name" maxLength={120} required /></label>
            <label>Email<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>
            {result?.error && <p className="form-error" role="alert">{result.error}</p>}
            <button className="button button-primary" type="submit" disabled={pending}>
              {pending ? "Sending…" : "Send booking request"} <Arrow />
            </button>
          </form>
        </>
      )}
    </section>
  );
}
