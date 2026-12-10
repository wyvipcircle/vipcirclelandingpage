"use client";

import { useRef, useState } from "react";
import { StayIcon } from "../../../stay-icon";
import { guestCountries } from "../../guest-countries";

export function GuestDialog({ name, demo, register }) {
  const dialog = useRef(null);
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState(false);
  const [share, setShare] = useState(false);
  const [demonstrated, setDemonstrated] = useState(false);
  const finished = result?.success || demonstrated;

  async function submit(event) {
    event.preventDefault();
    if (demo) {
      setDemonstrated(true);
      return;
    }
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setResult(null);
    try {
      setResult(await register(null, form));
    } catch {
      setResult({ error: "We couldn’t save your registration. Please try again." });
    } finally {
      setPending(false);
    }
  }

  return <>
    <button className="button button-primary" type="button" onClick={() => {
      setDemonstrated(false);
      dialog.current.showModal();
    }}>Join as a guest <StayIcon name="arrow" /></button>
    <dialog className="gathering-guest-dialog" ref={dialog} aria-labelledby="gathering-guest-title"
      onCancel={(event) => { if (pending) event.preventDefault(); }}>
      <header>
        <div><p className="eyebrow">{name}</p><h2 id="gathering-guest-title">Join as a guest</h2></div>
        <button type="button" className="gathering-guest-close" aria-label="Close registration" disabled={pending}
          onClick={() => dialog.current.close()}><StayIcon name="close" /></button>
      </header>
      {finished ? <div className="gathering-guest-body">
        <p role="status">{demonstrated ? "You’ve completed the registration walkthrough." : "Your registration is received. Each email can register once for this gathering."}</p>
        <button type="button" className="button button-primary" onClick={() => dialog.current.close()}>Done</button>
      </div> : <form className="gathering-guest-body" method="post" onSubmit={submit} aria-busy={pending}>
        {demo && <p className="gathering-guest-note">Registration walkthrough. Details entered here are not saved.</p>}
        <div className="gathering-guest-fields">
          <label>Full name<input name="name" autoComplete="name" maxLength={100} required /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
          <label>Phone number<input name="phone" type="tel" autoComplete="tel" maxLength={30} minLength={6} placeholder="+62" required /></label>
          <label>Country<select name="country" autoComplete="country" defaultValue="" required>
            <option value="" disabled>Select country</option>
            {guestCountries.map(({ code, name: country }) => <option key={code} value={code}>{country}</option>)}
          </select></label>
          <label className="gathering-contact">Alternative contact <span>(optional)</span>
            <input name="contact" maxLength={80} placeholder="WhatsApp number or social handle" />
          </label>
        </div>
        <label className="gathering-share">
          <input name="publicProfile" type="checkbox" checked={share} onChange={(event) => setShare(event.target.checked)} />
          <span>Show my name and country on the guest list</span>
        </label>
        {share && <label className="gathering-guest-photo">Profile photo <span>(optional, shown on the guest list)</span>
          <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" />
          <small>JPG, PNG, or WebP up to 2 MB.</small>
        </label>}
        <p className="gathering-guest-note">Contact details stay with the event team.</p>
        {result?.error && <p role="alert" className="form-error">{result.error}</p>}
        <button className="button button-primary" type="submit" disabled={pending}>
          {pending ? "Registering…" : "Join gathering"} <StayIcon name="arrow" />
        </button>
      </form>}
    </dialog>
  </>;
}
