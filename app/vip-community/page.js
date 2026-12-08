import { connection } from "next/server";
import { applyFaqContent } from "../cms/fields";
import { getContent } from "../cms/store";
import { communityEvents, communityFaqGroups, communityRequirements } from "../content";
import { FAQ, Gallery } from "../interactions";
import { ShowcaseVideo } from "../showcase-video";
import { Heading, Hero, Join, ProgramAbout, PublicPage } from "../site";

export const metadata = {
  title: "VIP Community",
  description: "Meet VIPCIRCLE’s featured travel creators and preview the kinds of gatherings we’re planning in Bali.",
};

export default async function VipCommunityPage() {
  await connection();
  const community = await getContent("vip-community");
  const [{ items }] = applyFaqContent(communityFaqGroups, community);

  return (
    <PublicPage>
      <Hero variant="vip-community" current="/vip-community" label="VIP Community" image={community.heroImage}
        heading={<><span>{community.heroTitle}</span> <em>{community.heroAccent}</em></>}
        description={community.heroDescription}>
        <Join intent="creator">Join as a creator</Join>
        <a href="#community-events" className="button button-glass">Preview gatherings</a>
      </Hero>

      <ProgramAbout id="community-about-title" content={community} requirements={communityRequirements} />

      <section className="section lifestyle-showcase community-showcase" aria-labelledby="community-creators-title">
        <div className="section-heading">
          <h2 id="community-creators-title">Featured <em>creators</em></h2>
          {community.showcaseCards.length === 0 && <p className="section-description">Creator profiles are coming soon.</p>}
        </div>
        {community.showcaseCards.length > 0 && (
          <Gallery className="lifestyle-gallery community-gallery" label="Featured creators">
            {community.showcaseCards.map(({ id, name, specialty, photo, video, profileUrl }) => {
              const words = name.trim().split(/\s+/);
              const initials = words.length > 1 ? words[0][0] + words.at(-1)[0] : words[0].slice(0, 2);
              const fallback = photo ? <img src={photo} alt="" loading="lazy" /> : <div className="creator-initials" aria-hidden="true">{initials}</div>;
              return (
                <article key={id} className="lifestyle-card community-creator">
                  {video ? <ShowcaseVideo key={video} src={video} poster={photo} title={name} fallback={fallback} /> : fallback}
                  <div className="lifestyle-card-copy">
                    <h3>{name}</h3>
                    <p>{specialty}</p>
                    {profileUrl && (
                      <a href={profileUrl} target="_blank" rel="noopener noreferrer" aria-label={`View profile for ${name}`}>
                        View profile
                        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                          <path d="M5 15 15 5m-7 0h7v7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </Gallery>
        )}
      </section>

      <section className="section" id="community-events" aria-labelledby="community-events-title">
        <Heading id="community-events-title" label="Event preview"
          description="A first look at the kinds of gatherings we’re planning in Bali. Dates, venues, and RSVP details will be announced once confirmed.">
          Get together <em>in Bali.</em>
        </Heading>
        <div className="community-event-grid wide">
          {communityEvents.map((event, index) => (
            <article className="community-event" key={event.name}>
              <img src={community[`event${index}Photo`]} alt="" loading="lazy" />
              <div>
                <p className="eyebrow">{community[`event${index}Type`]}</p>
                <h3>{community[`event${index}Name`]}</h3>
                <p>{community[`event${index}Description`]}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section home-faq" aria-labelledby="community-faq-title">
        <Heading label="FAQ" id="community-faq-title">VIP Community <em>questions.</em></Heading>
        <FAQ items={items} />
      </section>
    </PublicPage>
  );
}
