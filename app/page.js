import { ShowcaseVideo } from "./showcase-video";
import Link from "next/link";
import { faqGroups, propertyQuestions, showcase } from "./content";
import { connection } from "next/server";
import { applyFaqContent, homepageHeroPhotos, onboarding } from "./cms/fields";
import { getContent } from "./cms/store";
import { EditorialSlide } from "./editorial-slide";
import { IllustratedCard } from "./illustrated-card";
import PartnerMarquee from "./partner-marquee";
import { Arrow, FAQ, Gallery } from "./interactions";
import { StayIcon } from "./stay-icon";
import { Ecosystem, Heading, Hero, Join, PublicPage } from "./site";

const stats = [
  [73, "Say influencer recommendations influenced their travel booking decisions."],
  [84, "Of travelers under 40 report influencer impact on booking choices."],
  [61, "Find travel inspiration through social media."],
];

const lifestyleHighlights = [
  ["nightlife", "VIP Access Beach Club"],
  ["spa", "VIP Spa"],
  ["surf", "VIP Surfing"],
  ["coworking", "VIP Workspace"],
];

export default async function HomePage() {
  await connection();
  const [home, brands, community, faq, stay, lifestyle, destinationContent] = await Promise.all(
    ["home", "brands", "community", "faq", "vip-stay", "vip-lifestyle", "stay-destinations"].map(getContent),
  );
  const destinations = destinationContent.showcaseCards.map((destination) => ({
    ...destination,
    count: stay.showcaseCards.filter((card) => card.country === destination.country).length,
  }));
  const experiences = lifestyleHighlights.flatMap(([id, name]) => {
    const category = lifestyle.showcaseCards.find((card) => card.id === id);
    return category ? [{ ...category, name }] : [];
  });
  const partnership = applyFaqContent(faqGroups, faq)[0].items.slice(-propertyQuestions.length);
  const heroPhotos = [...new Set(Object.keys(homepageHeroPhotos).map((key) => home[key]).filter(Boolean))];
  const photos = heroPhotos.length ? heroPhotos : [homepageHeroPhotos.heroImage.value];
  return (
    <PublicPage>
      <Hero variant="home" photos={photos}
        heading={<><span><em>{home.heroAccent}</em></span><span>{home.heroTitle}</span></>}
        description={home.heroDescription}>
        <Link href="/vip-stay#stay-showcase" className="button button-primary">{home.heroStay}</Link>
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
        <div className="illustrated-grid wide">
          {[0, 1, 2].map((index) => (
            <IllustratedCard key={index} image={home[`audience${index}Illustration`]}
              title={home[`audience${index}Title`]} description={home[`audience${index}Copy`]} />
          ))}
        </div>
      </section>

      {destinations.length > 0 && <section className="section" id="destinations" aria-labelledby="destinations-title">
        <Heading id="destinations-title" label={home.stayLabel} description={home.stayDescription}>
          {home.stayTitle} <em>{home.stayAccent}</em>
        </Heading>
        <div className="browse-grid browse-destinations wide">
          {destinations.map(({ id, country, name, photo, count }) => (
            <Link className="browse-card photo-card" key={id}
              href={`/vip-stay?country=${country.toLowerCase()}#stay-showcase`}>
              <img src={photo} alt="" loading="lazy" />
              <div className="browse-card-copy">
                <h3>{name}</h3>
                <p>{count ? `${count} VIP ${count === 1 ? "Stay" : "Stays"} Listed` : "Destination preview"}</p>
              </div>
              <span className="browse-card-icon"><StayIcon name="arrow" /></span>
            </Link>
          ))}
        </div>
      </section>}

      <section className="section" id="experiences" aria-labelledby="lifestyle-title">
        <Heading id="lifestyle-title" label={home.experienceLabel} description={home.experienceDescription}>
          {home.experienceTitle} <em>{home.experienceAccent}</em>
        </Heading>
        {experiences.length > 0 && <div className="browse-grid browse-experiences wide">
          {experiences.map(({ id, name, photo }) => (
            <Link className="browse-card photo-card" key={id}
              href={`/vip-lifestyle?category=${id}#lifestyle-showcase`}>
              <img src={photo} alt="" loading="lazy" />
              <div className="browse-card-copy"><h3>{name}</h3></div>
              <span className="browse-card-icon"><StayIcon name="arrow" /></span>
            </Link>
          ))}
        </div>}
        <div className="center-action"><Link href="/vip-lifestyle#lifestyle-showcase" className="button button-primary">{home.experienceButton} <Arrow /></Link></div>
      </section>

      <section className="section editorial-gallery creator-showcase" id="showcase" aria-labelledby="showcase-title">
        <Heading label={community.headingLabel} id="showcase-title" description={community.headingDescription}>
          {community.headingTitle}<br /><em>{community.headingAccent}</em> {community.headingTail}
        </Heading>
        <Gallery className="editorial-track" label="Creator showcase" continuous>
          {showcase.map(({ image }, index) => {
            const photo = community[`card${index}Image`];
            const video = community[`card${index}Video`];
            const title = community[`card${index}Title`];
            const fallback = <img src={photo} alt={community[`card${index}Alt`]} loading="lazy" draggable={false} />;
            return (
              <EditorialSlide key={image} index={index} caption={title}>
                {video ? <ShowcaseVideo key={video} src={video} poster={photo} title={title} fallback={fallback} /> : fallback}
              </EditorialSlide>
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
