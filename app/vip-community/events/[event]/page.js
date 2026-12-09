import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getContent } from "../../../cms/store";
import { Header } from "../../../interactions";
import { httpsUrl } from "../../../r/stay-data";
import { PublicPage } from "../../../site";
import { StayIcon } from "../../../stay-icon";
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
  const status = scheduled ? type : "Event preview";
  const otherGatherings = events.filter((event) => event.id !== id);

  return <PublicPage>
    <article className="gathering-page" data-gathering={id}>
      <section className="hero gathering-hero" aria-labelledby="gathering-title">
        <div className="hero-art">
          <img src={photo} alt="" fetchPriority="high" />
        </div>
        <Header current="/vip-community" />
        <div className="gathering-masthead">
          <p className="eyebrow">VIP Community <span aria-hidden="true">·</span> {status}</p>
          <h1 id="gathering-title">{name}</h1>
          {rsvp && <a className="button button-primary" href="#gathering-attendance">RSVP details <StayIcon name="down" /></a>}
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
            <h2 id="gathering-program-title">{scheduled ? "The program" : "What to expect"}</h2>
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
            <h2 id="gathering-attendance-title">Attendance</h2>
            <p>{rsvp ? "RSVP to request a place at this gathering." : "RSVP details will be shared once attendance opens."}</p>
          </div>
          {rsvp && <a className="button button-primary" href={rsvp}>RSVP <StayIcon name="upRight" /></a>}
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
