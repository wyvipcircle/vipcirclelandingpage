"use client";

import { useRef, useState } from "react";
import { StayIcon } from "../../../stay-icon";

export function PaymentDialog({ property, amount, available, beforeOpen, stay }) {
  const dialog = useRef(null);
  const [method, setMethod] = useState("Card");
  const [finished, setFinished] = useState(false);

  const [guest, setGuest] = useState(null);
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const inFlight = useRef(false);
  const attempt = useRef(null);
  const opener = useRef(null);

  async function simulate() {
    if (!stay) { setFinished(true); return; }
    if (inFlight.current || reference) return;
    inFlight.current = true;
    setSaving(true);
    setError("");
    try {
      const result = await stay.save(guest, method, attempt.current.token);
      if (result.error) setError(result.error);
      else { setReference(result.reference); setFinished(true); }
    } catch {
      setError("We couldn’t save the booking simulation. Please try again.");
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  function open() {
    if (beforeOpen && !beforeOpen()) return;
    if (stay) {
      const contact = stay.readGuest();
      const snapshot = JSON.stringify([contact, stay.details, stay.selection]);
      if (attempt.current?.snapshot !== snapshot) attempt.current = { snapshot, token: crypto.randomUUID() };
      setGuest(contact);
      setError("");
    }
    setFinished(false);
    setMethod("Card");
    dialog.current.showModal();
  }

  return <>
    <button type="button" className="button button-primary review-send" ref={opener} onClick={open} disabled={!available || Boolean(reference)}>
      {stay ? "Continue to Payment" : `Pay ${amount}`} <StayIcon name="arrow" />
    </button>
    <dialog className="review-payment" ref={dialog} aria-labelledby="review-payment-title" onCancel={(event) => {
      if (inFlight.current) event.preventDefault();
    }} onClose={() => opener.current?.focus()}>
      <header>
        <h2 id="review-payment-title">{stay ? "Review again" : "Complete payment"}</h2>
        <button type="button" aria-label="Close payment" disabled={saving} onClick={() => dialog.current.close()}><StayIcon name="close" /></button>
      </header>
      <div className="review-payment-body">
        {stay && guest && <dl className="review-modal-details">
          <div><dt>Guest name</dt><dd>{guest.firstName} {guest.lastName}</dd></div>
          <div><dt>Email</dt><dd>{guest.email}</dd></div>
          <div><dt>Phone number</dt><dd>{guest.phone || "—"}</dd></div>
          {stay.details.experienceDate ? <>
            <div><dt>Experience</dt><dd>{property}</dd></div>
            <div><dt>Date</dt><dd>{stay.details.experienceDate}</dd></div>
            {stay.details.provider && <div><dt>Provider</dt><dd>{stay.details.provider}</dd></div>}
          </> : <>
            <div><dt>Property</dt><dd>{property}</dd></div>
            <div><dt>Check-in</dt><dd>{stay.details.checkIn}</dd></div>
            <div><dt>Check-out</dt><dd>{stay.details.checkOut}</dd></div>
          </>}
        </dl>}
        <div className="review-payment-amount"><span>{property}</span><strong>{amount}</strong></div>
        <p className="review-payment-disclosure">{stay ? "Simulated payment. Your booking will be confirmed without a charge." : "Payment demonstration. No charge or reservation is made."}</p>
        {finished ? <div className="review-payment-finished" role="status" tabIndex={-1} ref={(node) => node?.focus()}>
          <StayIcon name="check" />
          <h3>Payment simulation complete</h3>
          <p>{method} · {amount}</p>
          {reference && <p>Booking reference: <span title={reference}>{
            reference.replace(/^VC-WEB-([0-9a-f]{8})-([0-9a-f]{4})-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
              (_, first, second) => "VC-WEB-" + (first + second).toUpperCase())
          }</span></p>}
          <button type="button" className="button button-primary review-send" onClick={() => dialog.current.close()}>Back to booking</button>
        </div> : <>
          <fieldset className="review-payment-methods" disabled={saving}>
            <legend>Payment method</legend>
            <div>
              {["Apple Pay", "Link", "Card"].map((option) => <label key={option}>
                <input name="demo-payment-method" type="radio" checked={method === option}
                  onChange={() => setMethod(option)} />
                <span>{option}</span>
              </label>)}
            </div>
          </fieldset>
          {method === "Card" ? <dl className="review-payment-card" aria-label="Demo card information">
            <div><dt>Card number</dt><dd>•••• •••• •••• 4242</dd></div>
            <div><dt>Expiry date</dt><dd>MM / YY</dd></div>
            <div><dt>Security code</dt><dd>•••</dd></div>
            <div><dt>Cardholder name</dt><dd>Demo cardholder</dd></div>
          </dl> : <p className="review-wallet-note">{method} selected for this demonstration.</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="button" className="button button-primary review-send" onClick={simulate} disabled={saving}>
            {saving ? "Saving booking…" : "Simulate payment"} <StayIcon name="arrow" />
          </button>
        </>}
      </div>
    </dialog>
  </>;
}
