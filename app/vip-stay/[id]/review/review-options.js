"use client";

import { useRef, useState } from "react";
import { StayIcon } from "../../../stay-icon";

export function GuestDetails({ disabled }) {
  return <fieldset className="review-fields review-contact" aria-labelledby="review-guest-title" disabled={disabled}>
    <label>
      <span>Lead guest’s full name</span>
      <input name="name" autoComplete="name" maxLength={120} required />
    </label>
    <label>
      <span>Email address</span>
      <input type="email" name="email" autoComplete="email" maxLength={254} required />
    </label>
    <label className="review-contact-wide">
      <span>Phone number <small>Optional</small></span>
      <input type="tel" name="phone" autoComplete="tel" maxLength={30} placeholder="+62 …" />
    </label>
    <label className="review-contact-wide">
      <span>Special requests <small>Optional</small></span>
      <textarea name="requests" rows={3} maxLength={300} placeholder="Expected arrival time, bedding preferences, or accessibility needs" />
    </label>
  </fieldset>;
}

function CreatorName({ creator }) {
  const initials = creator.name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
  return <span className="review-creator-name">
    {creator.photo ? <img src={creator.photo} alt="" /> : <span className="review-creator-initials" aria-hidden="true">{initials}</span>}
    {creator.name}
  </span>;
}

export function BookingAttribution({ creators, disabled }) {
  const [mode, setMode] = useState("voucher");
  const [creator, setCreator] = useState(null);
  const dropdown = useRef(null);
  const trigger = useRef(null);

  function closeDropdown() {
    dropdown.current.open = false;
    trigger.current.focus();
  }

  return <fieldset className="review-attribution" disabled={disabled}>
    <legend>Voucher or recommendation <span>Optional</span></legend>
    {creators.length > 0 && <div className="review-attribution-choice">
      <label><input type="radio" name="attributionType" checked={mode === "voucher"} onChange={() => setMode("voucher")} /> Voucher code</label>
      <label><input type="radio" name="attributionType" checked={mode === "creator"} onChange={() => setMode("creator")} /> Influencer</label>
    </div>}
    <div hidden={mode !== "voucher"}>
      <label className="review-voucher">
        {creators.length === 0 && <span>Voucher code</span>}
        <input name="voucher" aria-label="Voucher code" placeholder="Enter code" autoComplete="off"
          maxLength={40} pattern="[A-Za-z0-9_\-]{1,40}" disabled={mode !== "voucher"} />
      </label>
      <p className="review-payment-note">We’ll verify your voucher when we confirm your booking.</p>
    </div>
    {mode === "creator" && <div>
      {creator && <input type="hidden" name="creator" value={creator.id} />}
      <details className="review-creator-picker" ref={dropdown}
        onKeyDown={(event) => {
          if (event.key === "Escape" && dropdown.current.open) {
            event.preventDefault();
            closeDropdown();
          }
        }}>
        <summary ref={trigger}>{creator ? <CreatorName creator={creator} /> : "Choose an influencer"}<StayIcon name="down" /></summary>
        <ul>
          {creators.map((item) => <li key={item.id}>
            <button type="button" aria-pressed={creator?.id === item.id} onClick={() => { setCreator(item); closeDropdown(); }}>
              <CreatorName creator={item} />{creator?.id === item.id && <StayIcon name="check" />}
            </button>
          </li>)}
          {creator && <li><button type="button" onClick={() => { setCreator(null); closeDropdown(); }}>Clear selection</button></li>}
        </ul>
      </details>
    </div>}
  </fieldset>;
}
