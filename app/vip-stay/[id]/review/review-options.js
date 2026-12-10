"use client";

import { useRef, useState } from "react";
import { StayIcon } from "../../../stay-icon";

export function CheckInChoice({ value, onChange, disabled }) {
  return <>
    <fieldset className="review-checkin" aria-labelledby="review-guest-title" disabled={disabled}>
      <label>
        <input type="radio" name="checkInAs" value="circle" required checked={value === "circle"} onChange={() => onChange("circle")} />
        <span><span className="brand-mark" aria-hidden="true" /><strong>Join VIP Circle</strong><small>Request membership with your booking.</small></span>
      </label>
      <label>
        <input type="radio" name="checkInAs" value="guest" required checked={value === "guest"} onChange={() => onChange("guest")} />
        <span><StayIcon name="users" /><strong>Continue as guest</strong><small>Book with your name and email.</small></span>
      </label>
    </fieldset>
    <div className="review-fields review-contact" hidden={!value}>
      <label>Full name<input name="name" autoComplete="name" maxLength={120} required={Boolean(value)} disabled={!value || disabled} /></label>
      <label>Email address<input type="email" name="email" autoComplete="email" maxLength={254} required={Boolean(value)} disabled={!value || disabled} /></label>
    </div>
  </>;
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
