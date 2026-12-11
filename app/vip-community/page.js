import Link from "next/link";
import { connection } from "next/server";
import { applyFaqContent } from "../cms/fields";
import { getContent } from "../cms/store";
import { communityFaqGroups, communityRequirements } from "../content";
import { creatorPlatforms } from "../creator-socials";
import { FAQ, Gallery } from "../interactions";
import { ShowcaseVideo } from "../showcase-video";
import { Heading, Hero, Join, ProgramAbout, PublicPage } from "../site";
import { CommunityBenefits } from "./benefits";
import { StayIcon } from "../stay-icon";
import { communityGatherings, gatheringHref } from "./gatherings";
import { CommunityPhotoGallery } from "./photo-gallery";

export const metadata = {
  title: "VIP Community",
  description: "Meet VIPCIRCLE’s featured travel creators and explore gatherings in Bali.",
};

const managedPlatforms = [
  ["youtubeUrl", "youtubeHandle", "YouTube", ["youtube.com", "youtu.be"]],
  ["instagramUrl", "instagramHandle", "Instagram", ["instagram.com"]],
  ["tiktokUrl", "tiktokHandle", "TikTok", ["tiktok.com"]],
];

function CreatorSocialLinks({ creator }) {
  const accounts = creator.managed ? managedPlatforms.flatMap(([urlKey, key, name, domains]) => {
    const raw = creator[urlKey];
    if (!raw || !URL.canParse(raw)) return [];
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password ||
        !domains.some((domain) => url.hostname === domain || url.hostname.endsWith("." + domain))) return [];
    const firstSegment = url.pathname.split("/")[1];
    const isHandle = firstSegment?.startsWith("@") || key === "instagramHandle";
    return [{ key, name, href: url.href, label: isHandle && firstSegment ? "@" + firstSegment.replace(/^@/, "") : name }];
  }) : creatorPlatforms.flatMap(({ key, name, origin, prefix }) =>
    creator[key] ? [{ key, name, href: `${origin}${prefix}${encodeURIComponent(creator[key])}`, label: `@${creator[key]}` }] : []);
  if (!accounts.length) return null;

  return (
    <ul className="creator-social-links" aria-label={`Social media for ${creator.name}`}>
      {accounts.map(({ key, name, href, label }) => (
        <li key={key}>
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} · ${creator.name}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" aria-hidden="true">
              {key === "youtubeHandle" ? <><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3z" /></> :
                key === "tiktokHandle" ? <path d="M14 4v11a4 4 0 1 1-4-4m4-7c0 3 2 5 5 5" /> : (
                <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.7" r="1" fill="currentColor" stroke="none" /></>
              )}
            </svg>
            <span>{label}</span>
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
        <a href="#community-events" className="button button-glass">Explore gatherings</a>
      </Hero>

      <ProgramAbout id="community-about-title" content={community} requirements={communityRequirements} />

      <CommunityBenefits />

      <section className="section community-showcase" aria-labelledby="community-creators-title">
        <div className="section-heading">
          <h2 id="community-creators-title">Featured <em>creators</em></h2>
          {community.showcaseCards.length === 0 && <p className="section-description">Creator profiles are coming soon.</p>}
        </div>
        {community.showcaseCards.length > 0 && (
          <Gallery className="community-gallery" label="Featured creators">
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
        <Heading id="community-events-title" label="VIP Community Gatherings"
          description="From coffee with fellow creators to dinner with local hosts. Explore each gathering for its program and attendance details.">
          Get together <em>in Bali.</em>
        </Heading>
        <div className="community-event-grid wide">
          {communityGatherings(community).map(({ id, name, photo }) => (
            <Link className="community-event photo-card" key={id} href={gatheringHref(id)}>
              <img src={photo} alt="" loading="lazy" />
              <h3>{name}</h3>
              <span className="community-event-link-icon"><StayIcon name="upRight" /></span>
            </Link>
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
