"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { DepositSummary } from "../../../shopify/deposit-summary";
import { stayDepositPrice } from "../../../shopify/deposit";
import { ShopifyCheckoutButton } from "../../../shopify/checkout-button";
import { StayIcon } from "../../../stay-icon";
import { activityPrice, bookedActivity } from "../../activity-packages";
import { ActivityDialog } from "../activity-dialog";
import { requestStay } from "../../booking-action";
import { activityQuantityLimit, bookingDate, bookingDateFormat, stayBookingHref } from "../../booking-selection";
import { linePrice, money, priceInIdr, priceTotals } from "../../pricing";
import { driverExtra, esimExtra } from "../../stay-extras";
import { MAX_ADD_ON_QUANTITY } from "../../trip";
import { simulateWebsiteBooking } from "../../website-booking";
import { PaymentDialog } from "./payment-dialog";
import { BookingAttribution, GuestDetails } from "./review-options";

export function BookingReview({ id, name, place, photo, villa, unit, livePrice, activities, selection, creators, today, campaign, recommendedBy, exchangeRates, shopifyCheckout, depositPercent, extraDepositPercent }) {
  const [quantities, setQuantities] = useState(selection.quantities);
  const [addOns, setAddOns] = useState(selection.addOns);
  const [choosing, setChoosing] = useState(null);
  const formRef = useRef(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState(null);
  const busy = useRef(false);
  const selected = activities.filter((item) => quantities[item.id]).map((item) => bookedActivity(item, addOns[item.id]));
  const selectedLifestyle = selected.filter((item) => !item.reviewOnly);
  const driver = selected.find(({ id }) => id === driverExtra.id);
  const esimRequested = Boolean(quantities[esimExtra.id]);
  const categories = new Map();
  const availableCategories = new Map();
  for (const item of activities) {
    if (!item.category || (item.legacyOnly && !quantities[item.id])) continue;
    if (!categories.has(item.category)) categories.set(item.category, []);
    categories.get(item.category).push(item);
    if (!quantities[item.id] && !availableCategories.has(item.category)) {
      availableCategories.set(item.category, item);
    }
  }
  const presentationOptions = unit.preview || selected.some((item) => item.preview);
  const sampleOffers = selected.some((item) => item.sampleOffer);
  const presentationRates = unit.presentationRate || selected.some((item) => item.presentationRate);
  const nights = (bookingDate(selection.checkOut) - bookingDate(selection.checkIn)) / 86_400_000;
  const lineItems = [
    { id: unit.id, name: unit.name, detail: `${nights} ${nights === 1 ? "night" : "nights"}${livePrice ? " · Price from property" : unit.rate ? ` × ${unit.rate}` : ""}`, price: livePrice ?? linePrice(unit.rate, nights) },
    ...selected.map((item) => ({
      id: item.id,
      name: item.packageName && !item.reviewOnly ? `${item.name} · ${item.packageName}` : item.name,
      detail: item.requestOnly ? item.packageName : item.rate ? `${quantities[item.id]} × ${item.rate}` : `Quantity: ${quantities[item.id]}`,
      price: activityPrice(item, quantities[item.id]), requestOnly: item.requestOnly,
    })),
  ];
  const checkoutPrices = lineItems.map(({ price }) => priceInIdr(price, exchangeRates));
  const converted = lineItems.some(({ price }) => price && exchangeRates[price.currency]);
  const totals = priceTotals(checkoutPrices);
  const hasUnpricedItems = checkoutPrices.some((price) => !price);
  const amount = [...totals].map(([currency, cents]) => money({ currency, cents })).join(" + ");
  const checkoutAvailable = !pending && !hasUnpricedItems && totals.size === 1 && totals.has("IDR");
  const deposit = stayDepositPrice(checkoutPrices, selected, depositPercent, extraDepositPercent);
  const paymentSelection = { ...selection, quantities, addOns, campaign, quoteIdr: totals.get("IDR") / 100 };
  const editHref = stayBookingHref(id, { ...selection, quantities, addOns }, false, campaign);

  function adjust(key, change, choices = addOns, replace = null) {
    const item = activities.find(({ id }) => id === key);
    const limit = activityQuantityLimit(item, choices[key]?.date, selection.checkOut);
    const next = { ...quantities, ...(replace ? { [replace]: 0 } : {}),
      [key]: Math.min(limit, Math.max(0, (quantities[key] ?? 0) + change)) };
    setQuantities(next);
    window.history.replaceState(null, "", stayBookingHref(id, { ...selection, quantities: next, addOns: choices }, true, campaign));
  }

  function toggleEsim() {
    if (esimRequested) {
      adjust(esimExtra.id, -1);
      return;
    }
    const choices = { ...addOns, [esimExtra.id]: { packageId: esimExtra.packages[0].id, date: selection.checkIn } };
    setAddOns(choices);
    adjust(esimExtra.id, 1, choices);
  }

  function readGuest(form = new FormData(formRef.current)) {
    return Object.fromEntries(["firstName", "lastName", "email", "phone"].map((key) => [key, form.get(key).trim()]));
  }

  function shopifyPayload() {
    if (!formRef.current.reportValidity()) return null;
    const form = new FormData(formRef.current);
    return { selection: paymentSelection, contact: readGuest(form), depositIdr: deposit?.deposit, voucher: (form.get("voucher") || "").trim() };
  }

  async function submit(event) {
    event.preventDefault();
    if (presentationOptions || sampleOffers || pending || busy.current || result?.success) return;
    const form = new FormData(event.currentTarget);
    for (const key of ["checkIn", "checkOut", "guests"]) form.set(key, selection[key]);
    form.set("unit", unit.id);
    for (const item of selected) {
      form.set(item.id, quantities[item.id]);
      if (addOns[item.id]) {
        form.set(`${item.id}-package`, addOns[item.id].packageId);
        form.set(`${item.id}-date`, addOns[item.id].date);
      }
    }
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

    <form ref={formRef} className="review-layout" onSubmit={submit} aria-busy={pending}>
      <div className="review-details">
        <section className="review-section review-guest" aria-labelledby="review-guest-title">
          <h2 id="review-guest-title">Guest details</h2>
          {result?.success ? <p role="status">Request received. We’ll email you to confirm availability and rates.</p> : <>
            <GuestDetails disabled={pending} />
          </>}
        </section>

        <section className="review-section" aria-labelledby="review-stay-title">
          <h2 id="review-stay-title">Your stay</h2>
          <div className="review-property">
            {photo && <img src={photo} alt="" />}
            <div>
              {place && <p className="listing-location"><StayIcon name="pin" />{place}</p>}
              <h3>{name}</h3>
              <p>{unit.name}</p>
              {unit.note && <p>{unit.note}</p>}
            </div>
          </div>
          <dl className="review-dates">
            <div><dt>Check-in</dt><dd>{bookingDateFormat.format(bookingDate(selection.checkIn))}</dd></div>
            <div><dt>Check-out</dt><dd>{bookingDateFormat.format(bookingDate(selection.checkOut))}</dd></div>
            <div><dt>Guests</dt><dd>{selection.guests}</dd></div>
          </dl>
        </section>

        <section className="review-section" aria-labelledby="review-trip-extras-title">
          <h2 id="review-trip-extras-title">Make the most of Bali</h2>
          <div className="review-trip-extras">
            <article className="review-trip-extra">
              <span className="review-trip-extra-icon"><StayIcon name="car" /></span>
              <div>
                <h3>{driverExtra.name}</h3>
                <p>{driverExtra.description}</p>
                <strong>{driverExtra.rate}</strong>
                {driver && <p role="status">From {bookingDateFormat.format(bookingDate(driver.date))} · {quantities[driver.id]} {quantities[driver.id] === 1 ? "day" : "days"}</p>}
                {!result?.success && <div className="review-trip-extra-actions">
                  <button className="button" type="button" disabled={pending}
                    onClick={() => setChoosing(driverExtra)}>{driver ? "Edit start date" : "Choose a start date"}</button>
                  {driver && <div className="trip-stepper" role="group" aria-label="Driver days">
                    <button type="button" aria-label="Remove one driver day" disabled={pending}
                      onClick={() => adjust(driver.id, -1)}>−</button>
                    <span aria-live="polite">{quantities[driver.id]}</span>
                    <button type="button" aria-label="Add one driver day"
                      disabled={pending || quantities[driver.id] >= activityQuantityLimit(driver, driver.date, selection.checkOut)}
                      onClick={() => adjust(driver.id, 1)}>+</button>
                  </div>}
                </div>}
              </div>
            </article>
            <article className="review-trip-extra">
              <span className="review-trip-extra-icon"><StayIcon name="signal" /></span>
              <div>
                <h3>{esimExtra.name}</h3>
                <p>{esimExtra.description}</p>
                <strong>{esimRequested ? "Requested · No charge at checkout" : "Plan and price on request"}</strong>
                {!result?.success && <div className="review-trip-extra-actions">
                  <button className="button" type="button" disabled={pending}
                    onClick={toggleEsim}>{esimRequested ? "Remove eSIM request" : "Request an eSIM"}</button>
                </div>}
              </div>
            </article>
          </div>
        </section>

        {(selectedLifestyle.length > 0 || availableCategories.size > 0) && <section className="review-section" aria-labelledby="review-addons-title">
          <h2 id="review-addons-title">VIP Lifestyle add-ons</h2>
          {selectedLifestyle.length > 0 ? <ul className="review-addons">
            {selectedLifestyle.map((item) => <li key={item.id}>
              <div className="review-addon-info">
                <img src={item.photo || photo || "/media/lifestyle-excursions.webp"} alt="" loading="lazy" />
                <div><h3>{item.name}</h3>{item.packageName && <p>{item.packageName} · {bookingDateFormat.format(bookingDate(item.date))}</p>}
                  {item.rate && <p>{item.rate}</p>}
                  {!result?.success && <button className="trip-package-edit" type="button" disabled={pending}
                    onClick={() => setChoosing(activities.find(({ id }) => id === item.id))}>Edit package</button>}
                </div>
              </div>
              {result?.success ? <span>× {quantities[item.id]}</span> :
                <div className="trip-stepper" role="group" aria-label={`Quantity for ${item.name}`}>
                  <button disabled={pending} type="button" aria-label={`Remove one ${item.name}`} onClick={() => adjust(item.id, -1)}>−</button>
                  <span>{quantities[item.id]}</span>
                  <button disabled={pending || quantities[item.id] >= MAX_ADD_ON_QUANTITY} type="button" aria-label={`Add one ${item.name}`} onClick={() => adjust(item.id, 1)}>+</button>
                </div>}
            </li>)}
          </ul> : <p>No add-ons in your booking yet.</p>}
          {!result?.success && availableCategories.size > 0 && <div className="review-extras">
            {[...availableCategories.values()].map((item) => <article className="review-extra" key={item.id}>
              <div className="photo-card">
                {(item.photo || photo) && <img src={item.photo || photo} alt="" loading="lazy" />}
                <h3>{item.categoryName}</h3>
              </div>
              <div className="review-extra-action">
                <button disabled={pending} type="button" aria-label={`Choose a vendor for ${item.categoryName}`} onClick={() => setChoosing(item)}>Choose vendor</button>
              </div>
            </article>)}
          </div>}
        </section>}
      </div>

      <aside className="review-summary booking-summary-card" aria-labelledby="review-price-title">
        <h2 id="review-price-title">Booking summary</h2>
        <dl className="booking-summary-facts">
          <div><dt>Check-in</dt><dd>{bookingDateFormat.format(bookingDate(selection.checkIn))}</dd></div>
          <div><dt>Check-out</dt><dd>{bookingDateFormat.format(bookingDate(selection.checkOut))}</dd></div>
          <div><dt>Guests</dt><dd>{selection.guests}</dd></div>
        </dl>
        <ul className="review-price-items" aria-live="polite">
          {lineItems.map(({ id, name, detail, price, requestOnly }) => <li key={id}>
            <div><strong>{name}</strong><p>{detail}</p></div>
            <span>{requestOnly ? "On request" : price ? money(price) : "Unavailable"}</span>
          </li>)}
        </ul>
        {recommendedBy ? <p className="review-attribution">Recommended by <strong>{recommendedBy}</strong></p>
          : !result?.success && <BookingAttribution creators={creators} disabled={pending} />}
        <div className="booking-summary-total" aria-live="polite">
          <strong>{totals.size && hasUnpricedItems ? "Estimated subtotal" : "Estimated total"}</strong>
          <div>{totals.size ? [...totals].map(([currency, cents]) => <p key={currency}>{money({ currency, cents })}</p>) : <p>On request</p>}</div>
        </div>
        {shopifyCheckout && deposit && <DepositSummary split={deposit} partnerLabel={selected.length ? "your providers" : name}
          balanceNote={selected.length ? "Pay the villa’s balance at check-in. Your experience vendor will contact you to confirm the booking and arrange direct payment of the balance." : "Pay the remaining balance directly to the villa at check-in."} />}
        {converted && <p className="review-payment-note">IDR estimate using ECB reference rates.</p>}
        {hasUnpricedItems && <p className="review-payment-note">Pricing is unavailable for some selections. Edit your trip to continue to payment.</p>}
        {(presentationOptions || presentationRates) && <p className="review-payment-note">Presentation pricing.</p>}
        {!result?.success && <>
          {shopifyCheckout
            ? <ShopifyCheckoutButton endpoint={`/vip-stay/${encodeURIComponent(id)}/review/shopify`}
              payload={shopifyPayload} onPending={setPending}
              available={checkoutAvailable && Boolean(deposit)} label="Pay deposit with Shopify"
              note="Test payment · no real charge. Your selected dates are for testing and do not reserve availability." />
            : sampleOffers ? <p className="review-payment-note">Online checkout is currently unavailable for this selection.</p>
            : <PaymentDialog property={name} amount={amount}
              beforeOpen={() => formRef.current.reportValidity()} available={checkoutAvailable} stay={{
                details: { checkIn: bookingDateFormat.format(bookingDate(selection.checkIn)), checkOut: bookingDateFormat.format(bookingDate(selection.checkOut)) },
                selection: { ...selection, quantities, addOns },
                readGuest,
                save: (guest, method, token) => simulateWebsiteBooking(id, paymentSelection, guest, method, token),
              }} />}
          {[...totals.keys()].some((currency) => currency !== "IDR") && <p className="review-payment-note">The IDR estimate is unavailable. Please try again later.</p>}
          {result?.error && <p className="form-error" role="alert">{result.error}</p>}
          {!presentationOptions && !sampleOffers && <button type="submit" className="review-request" disabled={pending}>
            {pending && busy.current ? "Sending…" : "Request booking by email"} <StayIcon name="arrow" />
          </button>}
        </>}
      </aside>
    </form>
    {choosing && <ActivityDialog activity={choosing} today={today} checkIn={selection.checkIn} checkOut={selection.checkOut}
      categories={choosing.category && !choosing.legacyOnly ? [...categories] : undefined}
      category={choosing.category} villa={villa}
      initial={quantities[choosing.id] ? addOns[choosing.id] : null} onClose={() => setChoosing(null)} onAdd={(choice, selectedId) => {
        const next = { ...addOns, [selectedId]: choice };
        const replaced = categories.get(choosing.category)?.some(({ id }) => id === selectedId) &&
          selectedId !== choosing.id && quantities[choosing.id] && addOns[choosing.id];
        setAddOns(next);
        adjust(selectedId, quantities[selectedId] ? 0 : replaced ? quantities[choosing.id] : 1, next, replaced ? choosing.id : null);
        setChoosing(null);
      }} />}
  </>;
}
