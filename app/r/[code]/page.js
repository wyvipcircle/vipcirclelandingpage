import { notFound } from "next/navigation";
import { cache } from "react";
import { baliToday, codePattern, httpsUrl, stayRpc } from "../stay-data";
import { StayBooking, StayGallery } from "./stay-interactions";
import "./stay.css";

const loadStay = cache(async (code) => codePattern.test(code)
  ? stayRpc("vip_read_stay_page", { referral_code: code }) : null);
const stayPhotos = (stay) => [...new Set([stay.photo_url, ...stay.gallery].map(httpsUrl).filter(Boolean))];

export async function generateMetadata({ params }) {
  const { code } = await params;
  const stay = await loadStay(code).catch(() => null);
  const title = stay ? stay.name + " | VIP Stay" : "VIP Stay | VIP Circle";
  const description = stay && (stay.highlight || stay.description || `${stay.type} in ${stay.location}`);
  const cover = stay && stayPhotos(stay)[0];
  return { title: { absolute: title }, description, robots: { index: false, follow: false }, referrer: "no-referrer",
    openGraph: { title, description, ...(cover && { images: [{ url: cover, alt: stay.name }] }) } };
}

function CreatorCard({ creator }) {
  const photo = httpsUrl(creator.photo_url);
  const video = httpsUrl(creator.video_url);
  return <article className="stay-creator">
    <div className="stay-creator-head">
      {photo ? <img src={photo} alt="" width="48" height="48" loading="lazy" referrerPolicy="no-referrer" />
        : <span className="stay-creator-initial" aria-hidden="true">{creator.name.trim().charAt(0).toUpperCase()}</span>}
      <div><h3>{creator.name}</h3>{creator.handle && <p>{creator.handle}</p>}</div>
    </div>
    {creator.recommendation && <p className="stay-creator-quote">{creator.recommendation}</p>}
    {video && <a className="stay-video" href={video} target="_blank" rel="noopener noreferrer">
      <span aria-hidden="true">▶</span> Watch property video <span aria-hidden="true">↗</span>
      <span className="stay-sr-only"> by {creator.name}</span>
    </a>}
  </article>;
}

export default async function StayPage({ params }) {
  const { code } = await params;
  const stay = await loadStay(code);
  if (!stay) notFound();
  const today = baliToday();
  const photos = stayPhotos(stay);
  const featured = stay.creators.find((creator) => creator.featured);
  const unavailable = stay.starts_on > today ? "Booking through this link opens on " + stay.starts_on + " (Bali time)."
    : stay.ends_on && stay.ends_on < today ? "This campaign has ended." : "Booking is currently unavailable through this link.";

  return <div className="stay-site">
    <header className="stay-top">
      <div className="stay-wrap"><a href="/" aria-label="VIP Circle home"><img src="/media/vipcircle-navy.webp" width="114" height="26" alt="VIP Circle" /></a>
        <span>VIP Stay</span></div>
    </header>
    <main className="stay-wrap stay-main">
      <div className="stay-heading">
        <div><p className="stay-location">{stay.type} <span aria-hidden="true">·</span> {stay.location}</p><h1>{stay.name}</h1>
          {featured && <a className="stay-recommended" href="#recommendations"><span aria-hidden="true">✦</span> Recommended by {featured.name}</a>}</div>
        {stay.bookable && <a href="#availability" className="stay-hero-action">Check availability <span aria-hidden="true">↘</span></a>}
      </div>
      <StayGallery photos={photos} name={stay.name} />
      <div className="stay-body-grid">
        <div className="stay-story">
          {(stay.description || stay.highlight || stay.room_count || stay.max_guests) && <section className="stay-section">
            <h2>About the stay</h2>
            {stay.highlight && <p className="stay-highlight">{stay.highlight}</p>}
            {stay.description && <p className="stay-copy">{stay.description}</p>}
            {(stay.room_count || stay.max_guests) && <dl className="stay-facts">
              {stay.room_count != null && <div><dt>Rooms or units</dt><dd>{stay.room_count}</dd></div>}
              {stay.max_guests != null && <div><dt>Guests</dt><dd>Up to {stay.max_guests}</dd></div>}
            </dl>}
          </section>}
          {stay.creators.length > 0 && <section className="stay-section" id="recommendations">
            <h2>Recommended by</h2>
            <div className="stay-creators">{stay.creators.map((creator) => <CreatorCard key={creator.handle || creator.name} creator={creator} />)}</div>
          </section>}
          {stay.amenities.length > 0 && <section className="stay-section"><h2>Amenities</h2>
            <ul className="stay-amenities">{stay.amenities.map((amenity, index) => <li key={index}><span aria-hidden="true">✓</span>{amenity}</li>)}</ul>
          </section>}
          {stay.guest_notes && <section className="stay-section"><h2>Good to know</h2><p className="stay-copy">{stay.guest_notes}</p></section>}
        </div>
        <StayBooking key={stay.code} code={stay.code} bookable={stay.bookable} canPassDates={stay.can_pass_dates} maxGuests={stay.max_guests} today={today} unavailable={unavailable} />
      </div>
    </main>
    <footer className="stay-wrap stay-footer"><a href="/">VIP Circle</a><span>{stay.location}</span></footer>
  </div>;
}
