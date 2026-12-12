import { notFound } from "next/navigation";
import { baliToday, httpsUrl } from "../stay-data";
import { StayBooking, StayGallery, StayVideoPreview } from "./stay-interactions";
import { StayIcon } from "../../stay-icon";
import { getContent } from "../../cms/store";
import { StayDetail } from "../../vip-stay/[id]/stay-detail";
import { loadStayCampaign, loadVendorCampaign } from "../campaign-data";
import { VendorCampaign } from "./vendor-campaign";
import "./stay.css";

const stayPhotos = (stay) => [...new Set([stay.photo_url, ...stay.gallery].map(httpsUrl).filter(Boolean))];

export async function generateMetadata({ params }) {
  const { code } = await params;
  const stay = await loadStayCampaign(code).catch(() => null);
  const vendor = stay ? null : await loadVendorCampaign(code).catch(() => null);
  if (vendor) return { title: { absolute: vendor.name + " | VIP Lifestyle" }, description: vendor.description,
    robots: { index: false, follow: false }, referrer: "no-referrer" };
  const title = stay ? stay.name + " | VIP Stay" : "VIP Stay | VIP Circle";
  const description = stay && (stay.highlight || stay.description || `${stay.type} in ${stay.location}`);
  const cover = stay && stayPhotos(stay)[0];
  return { title: { absolute: title }, description, robots: { index: false, follow: false }, referrer: "no-referrer",
    openGraph: { title, description, ...(cover && { images: [{ url: cover, alt: stay.name }] }) } };
}

function CreatorCard({ creator, poster }) {
  const photo = httpsUrl(creator.photo_url);
  const video = httpsUrl(creator.video_url);
  return <article className="stay-creator">
    {video && <StayVideoPreview url={video} poster={poster} creator={creator.name} />}
    <div className="stay-creator-head">
      {photo ? <img src={photo} alt="" width="48" height="48" loading="lazy" referrerPolicy="no-referrer" />
        : <span className="stay-creator-initial" aria-hidden="true">{(creator.name.replace(/^\[TEST\]\s*/i, "").trim().charAt(0) || "?").toUpperCase()}</span>}
      <div><h3>{creator.name}</h3>{creator.handle && <p>{creator.handle}</p>}</div>
      {creator.featured && <span className="stay-featured">Campaign creator</span>}
    </div>
    {creator.recommendation && <blockquote>{creator.recommendation}</blockquote>}

  </article>;
}

export default async function CampaignPage({ params, searchParams }) {
  const { code } = await params;
  const stay = await loadStayCampaign(code);
  if (!stay) {
    const vendor = await loadVendorCampaign(code);
    if (!vendor) notFound();
    return <VendorCampaign vendor={vendor} />;
  }
  const { showcaseCards } = await getContent("vip-stay");
  const property = showcaseCards.find(({ id, propertyId }) => propertyId ? propertyId === stay.property_id : id === stay.website_id);
  if (property) return <StayDetail stay={property} query={await searchParams} campaign={stay} />;
  const today = baliToday();
  const photos = stayPhotos(stay);
  const featured = stay.creators.find((creator) => creator.featured);
  const unavailable = stay.starts_on > today ? "Booking through this link opens on " + stay.starts_on + " (Bali time)."
    : stay.ends_on && stay.ends_on < today ? "This campaign has ended." : "Booking is currently unavailable through this link.";
  const facts = [
    ["house", "Property type", stay.type],
    ["bed", "Rooms or units", stay.room_count],
    ["users", "Guests", stay.max_guests ? `Up to ${stay.max_guests}` : null],
  ].filter(([, , value]) => value != null && value !== "");
  const map = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(stay.location);

  return <div className="stay-site">
    <a className="skip-link" href="#stay-main">Skip to stay details</a>
    <header className="stay-top">
      <div className="stay-wrap stay-top-inner">
        <a className="stay-brand" href="/" aria-label="VIP Circle home"><span className="brand-mark" aria-hidden="true" />VIPCIRCLE</a>
        <nav className="stay-nav" aria-label="Stay navigation">
          <a href="/vip-stay">VIP Stay</a><a href="#details">Stay details</a>
          {stay.creators.length > 0 && <a href="#recommendations">Creators</a>}
        </nav>
        {stay.bookable && <a href="#availability" className="stay-top-action">Check availability <StayIcon name="arrow" /></a>}
      </div>
    </header>
    <main className="stay-wrap stay-main" id="stay-main">
      <div className="stay-heading">
        <div>
          <p className="stay-program"><span aria-hidden="true" />VIP Stay</p>
          <h1>{stay.name}</h1>
          {stay.location && <a href="#location" className="stay-location"><StayIcon name="pin" />{stay.location}</a>}
        </div>
        {featured && <a className="stay-recommended" href="#recommendations">
          <span>Recommended by</span><strong>{featured.name} <StayIcon name="right" /></strong>
        </a>}
      </div>
      <StayGallery photos={photos} name={stay.name} />
      <div className="stay-body-grid">
        <div className="stay-story" id="details">
          {(stay.description || stay.highlight) && <section className="stay-section">
            <h2>About the stay</h2>
            {stay.highlight && <p className="stay-highlight">{stay.highlight}</p>}
            {stay.description && <p className="stay-copy">{stay.description}</p>}
          </section>}
          {facts.length > 0 && <section className="stay-section">
            <h2>Property details</h2>
            <dl className="stay-facts">{facts.map(([icon, label, value]) => <div key={label}>
              <StayIcon name={icon} /><div><dt>{label}</dt><dd>{value}</dd></div>
            </div>)}</dl>
          </section>}
          {stay.amenities.length > 0 && <section className="stay-section">
            <h2>Amenities</h2>
            <ul className="stay-amenities">{stay.amenities.map((amenity, index) => <li key={index}><StayIcon name="check" />{amenity}</li>)}</ul>
          </section>}
          {stay.guest_notes && <section className="stay-section"><h2>Good to know</h2><p className="stay-copy">{stay.guest_notes}</p></section>}
        </div>
        <StayBooking key={stay.code} code={stay.code} property={stay.name} bookable={stay.bookable} whatsapp={stay.whatsapp} maxGuests={stay.max_guests} today={today} unavailable={unavailable} />
      </div>
      {stay.location && <section className="stay-section stay-location-section" id="location">
        <h2>Location</h2>
        <div className="stay-location-panel">
          <span className="stay-location-icon"><StayIcon name="pin" /></span><p>{stay.location}</p>
          <a href={map} target="_blank" rel="noopener noreferrer">View area on map <StayIcon name="external" /></a>
        </div>
      </section>}
      {stay.creators.length > 0 && <section className="stay-section stay-recommendations" id="recommendations">
        <h2>Recommended by</h2>
        <div className="stay-creators">{stay.creators.map((creator, index) => <CreatorCard key={creator.handle || creator.name} creator={creator} poster={photos[index] || photos[0]} />)}</div>
      </section>}
    </main>
    <footer className="stay-footer">
      <div className="stay-wrap">
        <a className="stay-brand" href="/" aria-label="VIP Circle home"><span className="brand-mark" aria-hidden="true" />VIPCIRCLE</a>
        <nav aria-label="Footer navigation"><a href="/vip-stay">VIP Stay</a><a href="/faq">FAQ</a></nav>
      </div>
    </footer>
  </div>;
}
