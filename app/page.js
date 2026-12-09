import { ShowcaseVideo } from "./showcase-video";
import Link from "next/link";
import { faqGroups, propertyQuestions, showcase } from "./content";
import { connection } from "next/server";
import { applyFaqContent, onboarding } from "./cms/fields";
import { getContent } from "./cms/store";
import PartnerMarquee from "./partner-marquee";
import { Arrow, FAQ, Gallery, SocialMarks } from "./interactions";
import { Ecosystem, Heading, Hero, Join, PublicPage } from "./site";
import { parseHeroVideoUrl } from "./hero-video-source";
import { YouTubeHeroVideo } from "./youtube-hero-video";

const stats = [
  [73, "Say influencer recommendations influenced their travel booking decisions."],
  [84, "Of travelers under 40 report influencer impact on booking choices."],
  [61, "Find travel inspiration through social media."],
];

export default async function HomePage() {
  await connection();
  const [home, brands, community, faq] = await Promise.all(
    ["home", "brands", "community", "faq"].map(getContent),
  );
  const partnership = applyFaqContent(faqGroups, faq)[0].items.slice(-propertyQuestions.length);
  const heroVideo = parseHeroVideoUrl(home.heroVideoUrl);
  return (
    <PublicPage>
      <Hero variant="home" image={home.heroImage} video={heroVideo?.src}
        player={heroVideo?.youtubeId && <YouTubeHeroVideo key={heroVideo.youtubeId} id={heroVideo.youtubeId} />}
        heading={<><span><em>{home.heroAccent}</em></span><span>{home.heroTitle}</span></>}
        description={home.heroDescription}>
        <Join intent="stay">{home.heroStay}</Join>
        <Join intent="creator" secondary>{home.heroCreator}</Join>
      </Hero>

      <PartnerMarquee content={brands} />

      <section className="section" id="ecosystem" aria-labelledby="ecosystem-title">
        <Heading label={home.ecosystemLabel} id="ecosystem-title">{home.ecosystemTitle} <em>{home.ecosystemAccent}</em></Heading>
        <Ecosystem />
      </section>

      <section className="section" aria-labelledby="travel-title">
        <Heading id="travel-title" label={home.travelLabel}
          description={home.travelDescription}>
          {home.travelTitle}<br /><em>{home.travelAccent}</em> in travel.
        </Heading>
        <ul className="stat-grid">
          {stats.map(([number, body]) => <li key={number}><p className="stat-number">{number}<em>%</em></p><p>{body}</p></li>)}
        </ul>
        <p className="source-note">Source. <a href="https://partner.expediagroup.com/en-us/resources/research-insights/2025-traveler-value-index">Expedia Group, 2025 Traveler Value Index</a>. Survey of 11,000 adults across 11 markets.</p>
      </section>

      <section className="section" id="for-properties" aria-labelledby="audience-title">
        <Heading label={home.audienceLabel} id="audience-title"
          description={home.audienceDescription}>
          {home.audienceTitle} <em>{home.audienceAccent}</em> {home.audienceTail}
        </Heading>
        <Gallery className="audience-grid wide" label="Partnership options" mobileOnly>
          {[0, 1, 2].map((index) => (
            <article key={index} className="photo-card">
              <img src={home[`audience${index}Image`]} alt="" loading="lazy" />
              <div><h3>{home[`audience${index}Title`]}</h3><p>{home[`audience${index}Copy`]}</p></div>
            </article>
          ))}
        </Gallery>
      </section>

      <section className="section" id="experiences" aria-labelledby="lifestyle-title">
        <Heading id="lifestyle-title" label={home.experienceLabel} description={home.experienceDescription}>
          {home.experienceTitle} <em>{home.experienceAccent}</em>
        </Heading>
        <figure className="lifestyle-photo photo-card wide">
          <img src={home.experienceImage} alt={home.experienceAlt} loading="lazy" />
          <figcaption>{home.experienceCaption} <small>{home.experienceNote}</small></figcaption>
        </figure>
        <div className="center-action"><Link href="/vip-lifestyle" className="button button-primary">{home.experienceButton} <Arrow /></Link></div>
      </section>

      <section className="section showcase" id="showcase" aria-labelledby="showcase-title">
        <Heading label={community.headingLabel} id="showcase-title" description={community.headingDescription}>
          {community.headingTitle}<br /><em>{community.headingAccent}</em> {community.headingTail}
        </Heading>
        <Gallery className="creator-gallery" label="Creator showcase">
          {showcase.map(({ image }, index) => {
            const photo = community[`card${index}Image`];
            const video = community[`card${index}Video`];
            const title = community[`card${index}Title`];
            const fallback = <img className="card-photo" src={photo} alt={community[`card${index}Alt`]} loading="lazy" />;
            return (
              <figure className="creator-card" key={image}>
                {video ? <ShowcaseVideo key={video} src={video} poster={photo} className="card-photo" title={title} fallback={fallback} /> : fallback}
                <SocialMarks />
                <figcaption>{title}</figcaption>
              </figure>
            );
          })}
        </Gallery>
      </section>

      <section className="section" id="how-it-works" aria-labelledby="onboarding-title">
        <Heading label={home.worksLabel} id="onboarding-title" description={home.worksDescription}>
          {home.worksTitle} <em>{home.worksAccent}</em>
        </Heading>
        <div className="onboarding-grid">
          {onboarding.map(({ steps, intent }, index) => (
            <article key={intent} className="onboarding">
              <h3>{home[`onboarding${index}Title`]}</h3>
              <ol>
                {steps.map(([name], step) => (
                  <li key={name}><span aria-hidden="true">{step + 1}</span><div>
                    <h4>{home[`onboarding${index}Step${step}Title`]}</h4>
                    <p>{home[`onboarding${index}Step${step}Copy`]}</p>
                  </div></li>
                ))}
              </ol>
              <div className="center-action"><Join intent={intent} arrow>{home[`onboarding${index}Button`]}</Join></div>
            </article>
          ))}
        </div>
      </section>

      <section className="section home-faq" id="faq" aria-labelledby="faq-title">
        <Heading label={home.faqLabel} id="faq-title" description={home.faqDescription}>{home.faqTitle} <em>{home.faqAccent}</em></Heading>
        <FAQ items={partnership} />
      </section>
    </PublicPage>
  );
}
