import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { dbConfigured } from "../../../cms/db";
import { getContent } from "../../../cms/store";
import { Header, InterestButton } from "../../../interactions";
import { httpsUrl } from "../../../r/stay-data";
import { PublicPage } from "../../../site";
import { StayIcon } from "../../../stay-icon";
import { countryName } from "../../../vip-stay/listings";
import { countryFlag } from "../../guest-countries";
import { exampleGuests, publicGatheringGuests } from "../../gathering-guests";
import { registerGatheringGuest } from "../../gathering-registration";
import { GuestDialog } from "./guest-dialog";
import { communityGatherings, gatheringHref } from "../../gatherings";
import "./gathering.css";

export async function generateMetadata({ params }) {
  const { event: id } = await params;
  const events = communityGatherings(await getContent("vip-community"));
  const gathering = events.find((event) => event.id === id);
  if (!gathering) return {};
  return { title: `${gathering.name} | VIP Community`, description: gathering.description };
}

export default async function GatheringPage({ params }) {
  await connection();
  const { event: id } = await params;
  const events = communityGatherings(await getContent("vip-community"));
  const gathering = events.find((event) => event.id === id);
  if (!gathering) notFound();

  const { name, type, photo, detailPhoto, description, date, venue, agenda } = gathering;
  const scheduled = Boolean(date && venue);
  const rsvp = scheduled ? httpsUrl(gathering.rsvpUrl) : null;
  const demo = !scheduled || !dbConfigured();
  const guests = demo ? exampleGuests : await publicGatheringGuests(id);
  const otherGatherings = events.filter((event) => event.id !== id);

  return <PublicPage>
    <article className="gathering-page" data-gathering={id}>
      <section className="hero gathering-hero" aria-labelledby="gathering-title">
        <div className="hero-art">
          <img src={photo} alt="" fetchPriority="high" />
        </div>
        <Header current="/vip-community" />
        <div className="gathering-masthead">
          <p className="eyebrow">VIP Community <span aria-hidden="true">·</span> {type}</p>
          <h1 id="gathering-title">{name}</h1>
          <a className="button button-primary" href="#gathering-attendance">Join the gathering <StayIcon name="down" /></a>
        </div>
      </section>

      <div className="gathering-content wide">
        <Link className="gathering-back" href="/vip-community#community-events">
          <StayIcon name="left" /> All gatherings
        </Link>

        <section className="gathering-overview" aria-labelledby="gathering-overview-title">
          <div>
            <h2 id="gathering-overview-title">The gathering</h2>
            <p className="gathering-introduction">{description}</p>
          </div>
          <dl className="gathering-logistics">
            <div>
              <dt><StayIcon name="calendar" /> Date &amp; time</dt>
              <dd>{date || "To be announced"}</dd>
            </div>
            <div>
              <dt><StayIcon name="pin" /> Venue</dt>
              <dd>{venue || "Bali · venue to be announced"}</dd>
            </div>
          </dl>
        </section>

        {agenda.length > 0 && <section className="gathering-program" aria-labelledby="gathering-program-title">
          <img src={detailPhoto || photo} alt="" loading="lazy" />
          <div>
            <h2 id="gathering-program-title">The program</h2>
            <ol>
              {agenda.map(({ title, description }, index) => <li key={index}>
                <h3>{title}</h3>
                {description && <p>{description}</p>}
              </li>)}
            </ol>
          </div>
        </section>}

        <section id="gathering-attendance" className="gathering-attendance" aria-labelledby="gathering-attendance-title">
          <div>
            <h2 id="gathering-attendance-title">Join the gathering</h2>
            <p>Come as a guest or explore VIP Circle membership.</p>
          </div>
          <div className="gathering-attendance-actions">
            <GuestDialog key={id} name={name} demo={demo} register={registerGatheringGuest.bind(null, id)} />
            <InterestButton className="button gathering-secondary" intent="circle">Join VIP Circle</InterestButton>
            {rsvp && <a className="gathering-rsvp-link" href={rsvp}>Event RSVP <StayIcon name="upRight" /></a>}
          </div>
        </section>

        <section className="gathering-guests" aria-labelledby="gathering-guests-title">
          <h2 id="gathering-guests-title">Who’s joining</h2>
          {demo && <p className="gathering-guest-note">Example guest profiles</p>}
          {guests.length > 0 ? <ul className="gathering-guest-list">
            {guests.map((guest) => <li key={guest.id}>
              {guest.photo ? <img src={guest.photo} alt="" width="58" height="58" loading="lazy" /> :
                <span className="gathering-avatar" aria-hidden="true">{guest.name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("")}</span>}
              <div><h3>{guest.name}</h3><p><span aria-hidden="true">{countryFlag(guest.country)}</span> {countryName(guest.country)}</p></div>
            </li>)}
          </ul> : <p className="gathering-guest-note">Guests who share their profiles will appear here.</p>}
        </section>

        <nav className="gathering-related" aria-labelledby="gathering-related-title">
          <h2 id="gathering-related-title">More gatherings</h2>
          <ul>
            {otherGatherings.map((event) => <li key={event.id}>
              <Link href={gatheringHref(event.id)}>{event.name} <StayIcon name="arrow" /></Link>
            </li>)}
          </ul>
        </nav>
      </div>
    </article>
  </PublicPage>;
}
