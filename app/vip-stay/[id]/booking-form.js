"use client";

import { useEffect, useState } from "react";
import { Arrow } from "../../interactions";
import { StayIcon } from "../../stay-icon";
import { activityPrice, bookedActivity } from "../activity-packages";
import { activityDateInTrip, activityQuantityLimit, bookingDate, bookingDateFormat, stayBookingHref, validBookingDate } from "../booking-selection";
import { linePrice, money, priceInIdr, priceTotals } from "../pricing";
import { MAX_ADD_ON_QUANTITY } from "../trip";
import { ActivityDialog } from "./activity-dialog";
import { LifestyleMap } from "./lifestyle-map";

const featuredActivityCategories = ["photography", "dining", "nightlife"];
const activityCoverCategories = new Set([
  ...featuredActivityCategories, "excursions", "tours", "surf", "spa",
  "yoga", "fitness", "coworking", "cooking", "workshops",
]);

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

function CheckoutItems({ unit, stayPrice, nights, activities, quantities, onRemove }) {
  return <ul className="trip-summary-items">
    {unit && <li>
      <span>{unit.name}{stayPrice && <span className="trip-package-detail">{nights} {nights === 1 ? "night" : "nights"}</span>}</span>
      <small>{stayPrice ? money(stayPrice) : unit.rate ? `${unit.rate} / night` : "Stay"}</small>
    </li>}
    {activities.map(({ id, name, rate, date, packageName, reviewOnly, requestOnly }) => (
      <li key={id}>
        <span>{name} <small className="trip-summary-quantity">× {quantities[id]}</small>
          {packageName && date && <span className="trip-package-detail">
            {requestOnly ? packageName : `${packageName} · ${bookingDateFormat.format(bookingDate(date))}`}
          </span>}
          {reviewOnly && <button className="trip-package-edit" type="button" onClick={() => onRemove(id)}>Remove {name}</button>}
        </span>
        {rate && <small>{rate}</small>}
      </li>
    ))}
  </ul>;
}

export function BookingForm({ id, today, units, wholeProperty, activities, initial, points, villa, approximate, location, campaign, bookable = true, exchangeRates, pmsPricing, children }) {
  const [unitId, setUnitId] = useState(wholeProperty ? "stay" : initial.unitId || (units.find((item) => item.id === "stay")?.id ?? (units.length === 1 ? units[0].id : "")));
  const [quantities, setQuantities] = useState(initial.quantities);
  const [addOns, setAddOns] = useState(initial.addOns);
  const [choosing, setChoosing] = useState(null);
  const [mapVendor, setMapVendor] = useState(null);
  const groups = new Map();
  for (const activity of activities) {
    if (activity.reviewOnly || (activity.legacyOnly && !quantities[activity.id])) continue;
    const key = activity.category || activity.id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(activity);
  }
  const orderedGroups = new Map([
    ...featuredActivityCategories.filter((key) => groups.has(key)).map((key) => [key, groups.get(key)]),
    ...groups,
  ]);
  const activeGroup = groups.get(choosing);
  const currentOption = (items) => items.find((entry) => quantities[entry.id]) || items[0];
  const chosenActivity = activeGroup && currentOption(activeGroup);
  const [active, setActive] = useState(null);
  const [guestCount, setGuestCount] = useState(initial.guests ?? 1);
  const [checkIn, setCheckIn] = useState(initial.checkIn);
  const [checkOut, setCheckOut] = useState(initial.checkOut);
  const [quote, setQuote] = useState(null);
  const unit = units.find((item) => item.id === unitId);
  const selectedActivities = activities.filter((item) => quantities[item.id]).map((item) => bookedActivity(item, addOns[item.id]));
  const count = (unit ? 1 : 0) + selectedActivities.length;
  const guestLimit = Math.min(100, Math.max(1, Math.floor(Number(unit?.guests) || 100)));
  const guests = Math.min(Math.max(1, guestCount), guestLimit);
  const datesValid = validBookingDate(checkIn) && validBookingDate(checkOut) && checkIn >= today && checkOut > checkIn;
  const nights = datesValid ? (bookingDate(checkOut) - bookingDate(checkIn)) / 86_400_000 : 0;
  const quoteUrl = pmsPricing && bookable && unit && nights > 0 && nights <= 90
    ? "/api/stay-quote?" + new URLSearchParams({ property: id, checkIn, checkOut, guests, ...(campaign && { campaign }) })
    : null;
  const currentQuote = quoteUrl && quote?.url === quoteUrl ? quote.data : null;
  const checkingPrice = Boolean(quoteUrl && quote?.url !== quoteUrl);
  const rates = { ...exchangeRates, ...currentQuote?.exchangeRates };
  const stayPrice = unit && nights > 0
    ? pmsPricing ? currentQuote?.price : linePrice(unit.rate, nights) : null;
  const prices = unit && nights > 0 ? [stayPrice, ...selectedActivities.map((item) => activityPrice(item, quantities[item.id]))] : [];
  const totals = priceTotals(prices.map((price) => priceInIdr(price, rates)));
  const totalLabel = prices.some((price) => !price) ? "Estimated subtotal" : "Estimated total";
  const total = [...totals].map(([currency, cents]) => money({ currency, cents })).join(" + ");
  const converted = prices.some((price) => price && rates[price.currency]);
  const priceStatus = pmsPricing && bookable && unit && (checkingPrice ? "Checking villa price…"
    : nights > 90 ? "Choose a stay of up to 90 nights to check its price."
      : quoteUrl && !stayPrice ? "Villa price unavailable for these dates. Try different dates or guest count." : "");

  useEffect(() => {
    if (!quoteUrl) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      let data = null;
      try {
        const response = await fetch(quoteUrl, { signal: controller.signal });
        if (response.ok) data = await response.json();
      } catch {
        // The summary will show that the price could not be checked.
      }
      if (!controller.signal.aborted) setQuote({ url: quoteUrl, data });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [quoteUrl]);

  function adjust(activity, change) {
    document.getElementById("trip-cart")?.querySelector('input[name="checkOut"]')?.setCustomValidity("");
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
    } else if (selectedActivities.some((item) => item.date && (!activityDateInTrip(item.date, today, checkIn, checkOut) ||
      quantities[item.id] > activityQuantityLimit(item, item.date, checkOut)))) {
      event.preventDefault();
      input.setCustomValidity("Choose stay dates that include your add-ons, or edit the activity date.");
      input.reportValidity();
    }
  }

  return <div className="trip-planner">
    <div className="trip-planner-main">
      {children}
      <section className="trip-section" id="accommodation" aria-labelledby="accommodation-title">
        <h2 id="accommodation-title">{wholeProperty ? "Your villa" : "Choose your stay"}</h2>
        <div className="trip-units" role="group" aria-label={wholeProperty ? "Private villa" : "Accommodation options"}>
          {units.map((item) => <article className="trip-unit" data-selected={unitId === item.id || undefined} key={item.id}>
            {item.photo && <img src={item.photo} alt="" loading="lazy" />}
            <div className="trip-unit-copy">
              <h3>{item.name}</h3>
              {item.note && <p>{item.note}</p>}
              {item.guests && <p className="trip-capacity"><StayIcon name="users" /> Up to {item.guests} guests</p>}
            </div>
            <div className="trip-unit-action">
              {item.rate && <p>{item.rate} <small>/ night</small></p>}
              {!wholeProperty && <button type="button" className="trip-select" aria-label={`Select ${item.name}`} aria-pressed={unitId === item.id}
                onClick={() => setUnitId(unitId === item.id ? "" : item.id)}>
                {unitId === item.id ? <><StayIcon name="check" /> Selected</> : "Select"}
              </button>}
            </div>
          </article>)}
        </div>
      </section>

      <section className="trip-section" id="local-experiences" aria-labelledby="local-experiences-title">
        <p className="eyebrow">VIP Lifestyle</p>
        <h2 id="local-experiences-title">Around your stay</h2>
        <p className="trip-body-copy">Explore brands near your villa, then choose a date and package.</p>
        {orderedGroups.size === 0 && <p className="trip-body-copy">Add-ons are coming soon for this property.</p>}
        {orderedGroups.size > 0 && <div className="trip-activities">
          {Array.from(orderedGroups, ([group, items]) => {
            const item = currentOption(items);
            const choice = quantities[item.id] ? bookedActivity(item, addOns[item.id]) : null;
            const title = group === "dining" ? "VIP Private Dining" : item.categoryName || item.name;
            const cover = activityCoverCategories.has(group)
              ? `/media/around-your-stay/${group}.webp`
              : item.photo || "/media/lifestyle-excursions.webp";
            return <article key={group} className="trip-activity"
              data-highlighted={items.some((entry) => entry.id === active) || undefined}>
              <div className="trip-activity-cover" data-category={group}>
                <img src={cover} alt="" loading="lazy" />
                <h3>{title}</h3>
                <button className="trip-activity-choose" type="button"
                  aria-label={`Choose a vendor for ${title}`} onClick={() => { setMapVendor(null); setChoosing(group); }}>
                  Choose vendor <StayIcon name="arrow" />
                </button>
              </div>
              {choice && <div className="trip-activity-action">
                {choice.packageName && <p className="trip-activity-booked">
                  {choice.vendor && `${choice.name} · `}{choice.packageName} · {bookingDateFormat.format(bookingDate(choice.date))}
                </p>}
                {(choice.rate || item.rate) && <p className="trip-card-rate">{choice.rate || item.rate}</p>}
                <div className="trip-stepper" role="group" aria-label={`Quantity for ${item.name}`}>
                  <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => adjust(item.id, -1)}>−</button>
                  <span aria-live="polite">{quantities[item.id]}</span>
                  <button type="button" aria-label={`Add one ${item.name}`} disabled={quantities[item.id] >= MAX_ADD_ON_QUANTITY}
                    onClick={() => adjust(item.id, 1)}>+</button>
                </div>
              </div>}
            </article>;
          })}
        </div>}
      </section>

      <section className="trip-section" aria-labelledby="experience-map-title">
        <h2 id="experience-map-title">Explore the area</h2>
        <LifestyleMap points={points} active={active} onSelect={setActive} approximate={approximate} location={location}
          onChoose={vendorId => {
            const vendor = activities.find(item => item.id === vendorId);
            const group = vendor?.category || vendorId;
            if (!groups.has(group)) return;
            setMapVendor(vendorId);
            setChoosing(group);
          }} />
      </section>
    </div>

    <aside className="trip-booking-rail" id="trip-cart" aria-labelledby="trip-cart-title">
      <div className="direct-booking booking-summary-card">
        <h2 id="trip-cart-title">Booking summary</h2>
        <form action={stayBookingHref(id)} method="get" onSubmit={review}>
            {campaign && <input type="hidden" name="campaign" value={campaign} />}
            {unit && <input type="hidden" name="unit" value={unit.id} />}
            {selectedActivities.map(({ id }) =>
              <div key={id} hidden>
                <input type="hidden" name={id} value={quantities[id]} />
                {addOns[id] && <>
                  <input type="hidden" name={`${id}-package`} value={addOns[id].packageId} />
                  <input type="hidden" name={`${id}-date`} value={addOns[id].date} />
                </>}
              </div>)}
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
            <label className="booking-guest-control">
              <span>Guests</span>
              <select name="guests" value={guests} onChange={(event) => setGuestCount(Number(event.target.value))}>
                {Array.from({ length: guestLimit }, (_, index) => index + 1).map((count) =>
                  <option key={count} value={count}>{count} {count === 1 ? "guest" : "guests"}</option>)}
              </select>
            </label>
            <div aria-live="polite">
              {count > 0 ? <CheckoutItems unit={unit} stayPrice={priceInIdr(stayPrice, rates)} nights={nights}
                activities={selectedActivities} quantities={quantities}
                onRemove={(key) => adjust(key, -quantities[key])} />
                : <p>Choose a stay to start your booking.</p>}
            </div>
            {priceStatus && <p role="status">{priceStatus}</p>}
            {total && <div className="booking-summary-total" aria-live="polite">
              <span>{totalLabel}</span><strong>{total}</strong>
            </div>}
            {converted && <p className="review-payment-note">IDR estimate using ECB reference rates.</p>}
            <button className="button button-primary" type="submit" disabled={!unit || !bookable}>Review booking <Arrow /></button>
        </form>
      </div>
    </aside>
    <a className="trip-mobile-cart" href="#trip-cart">Your trip <span>{stayPrice && total ? total : `${count} ${count === 1 ? "item" : "items"}`} <StayIcon name="arrow" /></span></a>

    {chosenActivity && <ActivityDialog activity={chosenActivity} today={today} checkIn={checkIn} checkOut={checkOut}
      categories={[...orderedGroups]} category={choosing} villa={villa} selectedVendorId={mapVendor}
      initial={quantities[chosenActivity.id] ? addOns[chosenActivity.id] : null}
      onClose={() => setChoosing(null)} onAdd={(choice, selectedId) => {
        const replaced = activeGroup.some(({ id }) => id === selectedId) &&
          selectedId !== chosenActivity.id && quantities[chosenActivity.id] && addOns[chosenActivity.id];
        setAddOns({ ...addOns, [selectedId]: choice });
        setQuantities((current) => ({
          ...current, ...(replaced ? { [chosenActivity.id]: 0 } : {}),
          [selectedId]: current[selectedId] || (replaced ? current[chosenActivity.id] : 1),
        }));
        document.getElementById("trip-cart")?.querySelector('input[name="checkOut"]')?.setCustomValidity("");
        setChoosing(null);
      }} />}
  </div>;
}
