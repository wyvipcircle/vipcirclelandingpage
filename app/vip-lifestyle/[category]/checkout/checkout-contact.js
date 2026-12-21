"use client";

import { useState } from "react";
import { StayIcon } from "../../../stay-icon";
import { PaymentDialog } from "../../../vip-stay/[id]/review/payment-dialog";
import { GuestDetails } from "../../../vip-stay/[id]/review/review-options";
import { linePrice, money } from "../../../vip-stay/pricing";
import { driverExtra, esimExtra } from "../../../vip-stay/stay-extras";
import { MAX_ADD_ON_QUANTITY } from "../../../vip-stay/trip";
import { simulateLifestyleBooking } from "../../../vip-stay/website-booking";

export function LifestyleCheckout({ name, price, rate, category, selection, displayDate, provider, providerUrl,
  canSimulate, shopifyCheckout, samplePricing, conciergeEmail, children }) {
  const [driverDays, setDriverDays] = useState(0);
  const [esimRequested, setEsimRequested] = useState(false);
  const [openingShopify, setOpeningShopify] = useState(false);
  const [shopifyError, setShopifyError] = useState("");
  const driverPrice = linePrice(driverExtra.rate, driverDays);
  const total = canSimulate && !providerUrl ? { ...price, cents: price.cents + driverPrice.cents } : price;
  const canBookHere = canSimulate && !providerUrl;
  const experience = { ...selection, driverDays, esimRequested, quoteIdr: canBookHere ? total.cents / 100 : undefined };
  const conciergeBody = [
    `Experience: ${name}`, `Date: ${displayDate}`, `Provider: ${provider}`,
    ...(driverDays ? [`Driver + Car: ${driverDays} day(s), starting on the experience date. Estimate: ${money(driverPrice)}.`] : []),
    ...(esimRequested ? ["Bali Travel eSIM: Please confirm the available plans and prices."] : []),
  ].join("\n");
  const extrasLink = `mailto:${encodeURIComponent(conciergeEmail).replace("%40", "@")}?subject=${encodeURIComponent("VIP Lifestyle trip extras")}&body=${encodeURIComponent(conciergeBody)}`;

  async function openShopifyCheckout() {
    setOpeningShopify(true);
    setShopifyError("");
    try {
      const response = await fetch(`/vip-lifestyle/${encodeURIComponent(category)}/checkout/shopify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...selection, driverDays, esimRequested }),
      });
      const { checkoutUrl, error } = await response.json();
      if (!response.ok || !checkoutUrl) {
        setShopifyError(error || "Couldn't open Shopify checkout. Try again.");
        setOpeningShopify(false);
        return;
      }
      window.location.assign(checkoutUrl);
    } catch {
      setShopifyError("Couldn't open Shopify checkout. Try again.");
      setOpeningShopify(false);
    }
  }

  return <div className="review-layout">
    <div className="review-details">
      {children}
      <section className="review-section" aria-labelledby="lifestyle-trip-extras-title">
        <h2 id="lifestyle-trip-extras-title">Make the most of Bali</h2>
        <div className="review-trip-extras">
          <article className="review-trip-extra">
            <span className="review-trip-extra-icon"><StayIcon name="car" /></span>
            <div>
              <h3>{driverExtra.name}</h3>
              <p>{driverExtra.description}</p>
              <strong>{driverExtra.rate}</strong>
              {driverDays > 0 ? <>
                <p>From {displayDate} · {driverDays} {driverDays === 1 ? "day" : "days"}</p>
                <div className="trip-stepper lifestyle-extra-stepper" role="group" aria-label="Driver days">
                  <button type="button" aria-label="Remove one driver day" onClick={() => setDriverDays(driverDays - 1)}>−</button>
                  <span aria-live="polite">{driverDays}</span>
                  <button type="button" aria-label="Add one driver day" disabled={driverDays === MAX_ADD_ON_QUANTITY}
                    onClick={() => setDriverDays(driverDays + 1)}>+</button>
                </div>
              </> : <div className="review-trip-extra-actions">
                <button className="button" type="button" onClick={() => setDriverDays(1)}>Add driver</button>
              </div>}
            </div>
          </article>
          <article className="review-trip-extra">
            <span className="review-trip-extra-icon"><StayIcon name="signal" /></span>
            <div>
              <h3>{esimExtra.name}</h3>
              <p>{esimExtra.description}</p>
              <strong>Plan and price on request</strong>
              <div className="review-trip-extra-actions">
                <button className="button" type="button" onClick={() => setEsimRequested(!esimRequested)}>
                  {esimRequested ? "Remove eSIM request" : "Request an eSIM"}
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>
      {canBookHere && !shopifyCheckout && <form id="lifestyle-guest-details" className="review-section" onSubmit={(event) => event.preventDefault()}>
        <h2>Guest details</h2>
        <GuestDetails />
      </form>}
    </div>

    <aside className="review-summary booking-summary-card" aria-labelledby="lifestyle-summary-title">
      <h2 id="lifestyle-summary-title">Booking summary</h2>
      <dl className="booking-summary-facts">
        <div><dt>Date</dt><dd>{displayDate}</dd></div>
        <div><dt>Provider</dt><dd>{provider}</dd></div>
      </dl>
      <ul className="review-price-items" aria-live="polite">
        <li><strong>{name}</strong><span>{rate}</span></li>
        {driverDays > 0 && <li><div><strong>{driverExtra.name}</strong>
          <p>{driverDays} × {driverExtra.rate}</p></div><span>{money(driverPrice)}</span></li>}
        {esimRequested && <li><strong>{esimExtra.name}</strong><span>On request</span></li>}
      </ul>
      {total && <div className="booking-summary-total"><span>{canBookHere ? "Total" : "Experience total"}</span><strong>{money(total)}</strong></div>}
      {samplePricing && <p className="review-payment-note">Presentation pricing.</p>}
      {canBookHere && shopifyCheckout ? <>
        <button type="button" className="button button-primary review-send" disabled={openingShopify} onClick={openShopifyCheckout}>
          {openingShopify ? "Opening checkout…" : "Continue to Shopify checkout"} <StayIcon name="arrow" />
        </button>
        <p className="review-payment-note">Test payment · no real charge. Enter guest and payment details in Shopify.</p>
        {shopifyError && <p className="review-payment-note" role="alert">{shopifyError}</p>}
      </> : canBookHere ? <>
        <PaymentDialog property={name} amount={money(total)} available
          beforeOpen={() => document.getElementById("lifestyle-guest-details").reportValidity()} stay={{
            details: { experienceDate: displayDate, provider }, selection: experience,
            readGuest: () => {
              const fields = new FormData(document.getElementById("lifestyle-guest-details"));
              return Object.fromEntries(["firstName", "lastName", "email", "phone"].map((key) => [key, fields.get(key).trim()]));
            },
            save: (guest, method, token) => simulateLifestyleBooking(category, experience, guest, method, token),
          }} />
        <p className="review-payment-note">Simulated payment · no charge.</p>
      </> : <>
        {providerUrl
          ? <a className="button button-primary review-send" href={providerUrl} target="_blank" rel="noreferrer">Continue with provider <StayIcon name="external" /></a>
          : <p className="review-payment-note">Online payment is unavailable for this package.</p>}
        {(driverDays > 0 || esimRequested) && <>
          <p className="review-payment-note">Arrange these extras separately with the VIPCIRCLE team.</p>
          <a className="review-request" href={extrasLink}>Email VIPCIRCLE about extras <StayIcon name="arrow" /></a>
        </>}
      </>}
    </aside>
  </div>;
}
