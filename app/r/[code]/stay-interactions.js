"use client";

import { useEffect, useRef, useState } from "react";
import { StayIcon } from "../../stay-icon";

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
  const playbackControl = useRef(null);
  useEffect(() => {
    if (playing) playbackControl.current?.focus({ preventScroll: true });
  }, [playing, failed]);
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
    return <video ref={playbackControl} className="stay-video-player" src={url} poster={thumbnail}
      aria-label={`Campaign video by ${creator}`} controls autoPlay playsInline onError={() => setFailed(true)} />;
  }
  const contents = <>
    {thumbnail && <img src={thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer"
      onError={thumbnail !== poster && poster ? (event) => {
        if (event.currentTarget.getAttribute("src") !== poster) event.currentTarget.src = poster;
      } : undefined} />}
    <span className="stay-video-platform">{platform}</span>
    <span className="stay-video-play"><StayIcon name="play" /></span>
    <span className="stay-video-caption">{failed ? "Open video" : "Watch campaign video"}<span className="stay-sr-only"> by {creator}</span></span>
  </>;
  return native && !failed
    ? <button className="stay-video-preview" type="button" onClick={() => setPlaying(true)}>{contents}</button>
    : <a ref={playbackControl} className="stay-video-preview" href={url} target="_blank" rel="noopener noreferrer">{contents}</a>;
}

const dateLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const utcDate = (date) => new Date(date + "T00:00:00Z");
function nextDay(date) {
  const value = utcDate(date);
  value.setUTCDate(value.getUTCDate() + 1);
  return value.toISOString().slice(0, 10);
}

function whatsappLink(number, property, code, checkIn, checkOut, guests) {
  const message = [
    "Hello! I’d like to verify my VIP Circle Community membership and check availability for this stay.",
    "",
    `Property: ${property}`,
    `VIP Circle campaign code: ${code.toUpperCase()}`,
    `Check-in: ${dateLabel.format(utcDate(checkIn))}`,
    `Check-out: ${dateLabel.format(utcDate(checkOut))}`,
    `Guests: ${guests}`,
    "",
    "Could you confirm availability, the rate, and any VIP Community benefits I’m eligible for? Please let me know what you need to verify my membership. Thank you!",
  ].join("\n");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function StayBooking({ code, property, bookable, whatsapp, maxGuests, today, unavailable }) {
  const modal = useRef(null);
  const recorded = useRef(false);
  const [selection, setSelection] = useState(null);
  const [checkIn, setCheckIn] = useState("");
  const contact = /^[1-9][0-9]{7,14}$/.test(whatsapp ?? "") ? whatsapp : null;
  const checkoutMin = nextDay(checkIn || today);

  useEffect(() => {
    if (!bookable || recorded.current) return;
    recorded.current = true;
    fetch(`/r/${encodeURIComponent(code)}/booking`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "visit" }),
    }).catch(() => {});
  }, [bookable, code]);

  function handleRequest(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const arrival = fields.get("checkIn");
    const departure = fields.get("checkOut");
    const guests = Number(fields.get("guests"));
    const link = contact ? whatsappLink(contact, property, code, arrival, departure, guests) : null;
    if (event.nativeEvent.submitter?.value === "whatsapp" && link) {
      window.location.assign(link);
      return;
    }
    setSelection({ arrival, departure, guests, link });
    modal.current?.showModal();
  }

  return <aside className="stay-reserve" id="availability" aria-label="Booking availability">
    <div className="stay-reserve-head"><h2>Plan your stay</h2></div>
    {bookable ? <>
      <form onSubmit={handleRequest}>
        <p>Choose your dates and guest count to request availability and VIP Community benefits.</p>
        <div className="stay-date-grid">
          <label>Check-in<input name="checkIn" type="date" min={today} required value={checkIn} onChange={(event) => setCheckIn(event.target.value)} /></label>
          <label>Check-out<input name="checkOut" type="date" min={checkoutMin} required /></label>
        </div>
        <label>Guests<input name="guests" type="number" min="1" max={maxGuests || 100} defaultValue={maxGuests === 1 ? 1 : 2} required /></label>
        <button type="submit" className="stay-cta" value="availability">Check availability <StayIcon name="arrow" /></button>
        {contact && <button type="submit" className="stay-whatsapp-action" value="whatsapp">Verify via WhatsApp <StayIcon name="external" /></button>}
      </form>
      <dialog className="stay-booking-dialog" ref={modal} aria-labelledby="stay-maintenance-title">
        <form method="dialog" className="stay-booking-close"><button type="submit" aria-label="Close booking message"><StayIcon name="close" /></button></form>
        <h2 id="stay-maintenance-title">Online availability is under maintenance</h2>
        <p>{contact ? "Continue on WhatsApp to confirm availability and verify your VIP Community membership for eligible benefits."
          : "This property’s WhatsApp contact is not available yet. Please try again later."}</p>
        {selection && <dl className="stay-request-summary">
          <div><dt>Check-in</dt><dd>{dateLabel.format(utcDate(selection.arrival))}</dd></div>
          <div><dt>Check-out</dt><dd>{dateLabel.format(utcDate(selection.departure))}</dd></div>
          <div><dt>Guests</dt><dd>{selection.guests}</dd></div>
          <div><dt>Campaign code</dt><dd>{code.toUpperCase()}</dd></div>
        </dl>}
        {selection?.link && <a className="stay-cta" href={selection.link} target="_blank" rel="noopener noreferrer">
          Verify via WhatsApp <StayIcon name="external" />
        </a>}
      </dialog>
    </> : <p>{unavailable}</p>}
  </aside>;
}
