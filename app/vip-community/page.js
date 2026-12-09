import { connection } from "next/server";
import { applyFaqContent } from "../cms/fields";
import { getContent } from "../cms/store";
import { communityEvents, communityFaqGroups, communityRequirements } from "../content";
import { creatorPlatforms } from "../creator-socials";
import { FAQ, Gallery } from "../interactions";
import { ShowcaseVideo } from "../showcase-video";
import { Heading, Hero, Join, ProgramAbout, PublicPage } from "../site";
import { CommunityBenefits } from "./benefits";
import { CommunityPhotoGallery } from "./photo-gallery";

export const metadata = {
  title: "VIP Community",
  description: "Meet VIPCIRCLE’s featured travel creators and preview the kinds of gatherings we’re planning in Bali.",
};

function CreatorSocialLinks({ creator }) {
  const accounts = creatorPlatforms.filter(({ key }) => creator[key]);
  if (!accounts.length) return null;

  return (
    <ul className="creator-social-links" aria-label={`Social media for ${creator.name}`}>
      {accounts.map(({ key, name, origin, prefix }) => (
        <li key={key}>
          <a href={`${origin}${prefix}${encodeURIComponent(creator[key])}`} target="_blank" rel="noopener noreferrer" aria-label={`${name} @${creator[key]}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" aria-hidden="true">
              {key === "youtubeHandle" ? <><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" /></> : (
                <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.7" r="1" fill="currentColor" stroke="none" /></>
              )}
            </svg>
            <span>@{creator[key]}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default async function VipCommunityPage() {
  await connection();
  const [community, gallery] = await Promise.all([getContent("vip-community"), getContent("community-gallery")]);
  const [{ items }] = applyFaqContent(communityFaqGroups, community);

  return (
    <PublicPage>
      <Hero variant="vip-community" current="/vip-community" label="VIP Community" image={community.heroImage}
        heading={<><span>{community.heroTitle}</span><span><em>{community.heroAccent}</em></span></>}
        description={community.heroDescription}>
        <Join intent="creator">Join as a creator</Join>
        <a href="#community-events" className="button button-glass">Preview gatherings</a>
      </Hero>

      <ProgramAbout id="community-about-title" content={community} requirements={communityRequirements} />

      <CommunityBenefits gatheringName={community.event1Name} gatheringPhoto={community.event1Photo} />

      <section className="section community-showcase" aria-labelledby="community-creators-title">
        <div className="section-heading">
          <h2 id="community-creators-title">Featured <em>creators</em></h2>
          {community.showcaseCards.length === 0 && <p className="section-description">Creator profiles are coming soon.</p>}
        </div>
        {community.showcaseCards.length > 0 && (
          <Gallery className="lifestyle-gallery community-gallery" label="Featured creators">
            {community.showcaseCards.map((creator) => {
              const { id, name, photo, video } = creator;
              const words = name.trim().split(/\s+/);
              const initials = words.length > 1 ? words[0][0] + words.at(-1)[0] : words[0].slice(0, 2);
              const fallback = photo ? <img src={photo} alt="" loading="lazy" /> : <div className="creator-initials" aria-hidden="true">{initials}</div>;
              return (
                <article key={id} className="lifestyle-card community-creator">
                  {video ? <ShowcaseVideo key={video} src={video} poster={photo} title={name} fallback={fallback} /> : fallback}
                  <div className="creator-caption">
                    <h3>{name}</h3>
                    <CreatorSocialLinks creator={creator} />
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

      <CommunityPhotoGallery content={gallery} />

      <section className="section home-faq" aria-labelledby="community-faq-title">
        <Heading label="FAQ" id="community-faq-title">VIP Community <em>questions.</em></Heading>
        <FAQ items={items} />
      </section>
    </PublicPage>
  );
}
