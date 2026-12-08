"use client";

import { useEffect, useRef, useState } from "react";
import { StayIcon } from "./stay-icon";

export function StayGallery({ photos, name }) {
  const gallery = useRef(null);
  const [selected, setSelected] = useState(0);
  if (!photos.length) return null;
  const visible = photos.slice(0, 4);
  const more = photos.length - visible.length;

  function open(index) {
    setSelected(index);
    gallery.current?.showModal();
  }
  function step(offset) {
    setSelected((index) => (index + offset + photos.length) % photos.length);
  }

  return <section className="stay-gallery-section" aria-label="Property photos">
    <div className={`stay-gallery stay-gallery-${visible.length}`}>
      {visible.map((url, index) => <button type="button" className="stay-photo-tile" key={url}
        aria-label={index === 3 && more > 0 ? `View ${more} more property photos` : `Open property photo ${index + 1}`}
        onClick={() => open(index === 3 && more > 0 ? visible.length : index)}>
        <img src={url} alt={`${name} · photo ${index + 1}`}
          loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : undefined} referrerPolicy="no-referrer" />
        {index === 3 && more > 0 && <span className="stay-photo-more" aria-hidden="true">+{more}</span>}
      </button>)}
      {photos.length > 1 && <button type="button" className="stay-gallery-button" onClick={() => open(0)}>
        <StayIcon name="grid" /> View all {photos.length} photos
      </button>}
    </div>
    <dialog className="stay-photo-dialog" ref={gallery} aria-label={`${name} photo gallery`} onKeyDown={(event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        step(event.key === "ArrowLeft" ? -1 : 1);
      }
    }}>
      <div className="stay-gallery-toolbar"><h2>{name}</h2><form method="dialog">
        <button type="submit" aria-label="Close gallery"><StayIcon name="close" /></button>
      </form></div>
      <img src={photos[selected]} alt={`${name} · photo ${selected + 1}`} loading="lazy" referrerPolicy="no-referrer" />
      {photos.length > 1 && <div className="stay-gallery-controls">
        <button type="button" aria-label="Previous photo" onClick={() => step(-1)}><StayIcon name="left" /></button>
        <p aria-live="polite">{selected + 1} / {photos.length}</p>
        <button type="button" aria-label="Next photo" onClick={() => step(1)}><StayIcon name="right" /></button>
      </div>}
    </dialog>
  </section>;
}

export function StayVideoPreview({ url, poster, creator }) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const source = new URL(url);
  const host = source.hostname.replace(/^www\./, "");
  const isYouTube = host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be";
  const segments = source.pathname.split("/").filter(Boolean);
  const youtubeId = host === "youtu.be" ? segments[0] : source.searchParams.get("v")
    || (["shorts", "embed", "live"].includes(segments[0]) ? segments[1] : "");
  const thumbnail = isYouTube && /^[A-Za-z0-9_-]{11}$/.test(youtubeId)
    ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg` : poster;
  const native = /\.(mp4|webm)$/i.test(source.pathname);
  const platform = isYouTube ? "YouTube" : host === "instagram.com" ? "Instagram"
    : host === "tiktok.com" || host.endsWith(".tiktok.com") ? "TikTok" : "Video";
  if (native && playing && !failed) {
    return <div className="stay-video-preview">
      <video src={url} poster={thumbnail} aria-label={`Property video by ${creator}`} controls autoPlay playsInline onError={() => setFailed(true)} />
    </div>;
  }
  const contents = <>
    {thumbnail && <img src={thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer"
      onError={thumbnail !== poster && poster ? (event) => {
        if (event.currentTarget.getAttribute("src") !== poster) event.currentTarget.src = poster;
      } : undefined} />}
    <span className="stay-video-platform">{platform}</span>
    <span className="stay-video-play"><StayIcon name="play" /></span>
    <span className="stay-video-caption">{failed ? "Open video" : "Watch property video"}<span className="stay-sr-only"> by {creator}</span></span>
  </>;
  return native && !failed
    ? <button className="stay-video-preview" type="button" onClick={() => setPlaying(true)}>{contents}</button>
    : <a className="stay-video-preview" href={url} target="_blank" rel="noopener noreferrer">{contents}</a>;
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
    <div className="stay-reserve-head"><h2>Plan your stay</h2></div>
    {bookable ? <form onSubmit={book}>
      <p>{canPassDates ? "Choose dates to check live rates and availability with the property." : "Choose dates and check availability on the property’s booking page."}</p>
      {canPassDates && <><div className="stay-date-grid">
        <label>Check-in<input name="checkIn" type="date" min={today} required value={checkIn} onChange={(event) => setCheckIn(event.target.value)} /></label>
        <label>Check-out<input name="checkOut" type="date" min={checkIn || today} required /></label>
      </div><label>Guests<input name="guests" type="number" min="1" max={maxGuests || 100} defaultValue={maxGuests === 1 ? 1 : 2} required /></label></>}
      <button type="submit" className="stay-cta" disabled={pending}>{pending ? "Opening booking page…" : "Check availability"} <StayIcon name="arrow" /></button>
      <p className="stay-reserve-note">The property confirms your rate and reservation.</p>
      {error && <p role="alert" className="stay-error">{error}</p>}
    </form> : <p>{unavailable}</p>}
  </aside>;
}
