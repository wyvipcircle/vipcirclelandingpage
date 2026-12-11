import { ShowcaseVideo } from "./showcase-video";
import Link from "next/link";
import { faqGroups, propertyQuestions, showcase } from "./content";
import { connection } from "next/server";
import { applyFaqContent, homepageHeroPhotos, onboarding } from "./cms/fields";
import { getContent } from "./cms/store";
import { EditorialSlide } from "./editorial-slide";
import PartnerMarquee from "./partner-marquee";
import { Arrow, FAQ, Gallery } from "./interactions";
import { LifestyleCategoryCards } from "./vip-lifestyle/category-cards";
import { StayIcon } from "./stay-icon";
import { ListingCard } from "./vip-stay/listing-card";
import { Heading, Hero, Join, PublicPage } from "./site";

const stats = [
  [73, "Say influencer recommendations influenced their travel booking decisions."],
  [84, "Of travelers under 40 report influencer impact on booking choices."],
  [61, "Find travel inspiration through social media."],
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
  const properties = stay.showcaseCards;
  const featuredStays = ["villa palem", "uluviu", "villa bugis"]
    .map((name) => properties.find((card) => card.name.trim().toLowerCase() === name))
    .filter(Boolean);
  const homeStays = [...featuredStays, ...properties.filter((card) => !featuredStays.includes(card))].slice(0, 3);
  const featured = ["nightlife", "spa", "surf", "coworking"];
  const experiences = [
    ...featured.flatMap((id) => lifestyle.showcaseCards.filter((card) => card.id === id)),
    ...lifestyle.showcaseCards.filter((card) => !featured.includes(card.id)),
  ];
  const partnership = applyFaqContent(faqGroups, faq)[0].items.slice(-propertyQuestions.length);
  const heroPhotos = [...new Set(Object.keys(homepageHeroPhotos).map((key) => home[key]).filter(Boolean))];
  const photos = heroPhotos.length ? heroPhotos : [homepageHeroPhotos.heroImage.value];
  return (
    <PublicPage>
      <div className="home-opening">
        <Hero variant="home" photos={photos}
          heading={<><span><em>{home.heroAccent}</em></span><span>{home.heroTitle}</span></>}
          description={home.heroDescription}>
          <Link href="/vip-stay#stay-showcase" className="button button-primary">{home.heroStay}</Link>
          <Join intent="creator" secondary>{home.heroCreator}</Join>
        </Hero>
        <PartnerMarquee content={brands} />
      </div>

      {homeStays.length > 0 && <section className="section home-stays" id="featured-stays" aria-labelledby="featured-stays-title">
        <Heading id="featured-stays-title" label={home.featuredStayLabel} description={home.featuredStayDescription}>
          {home.featuredStayTitle} <em>{home.featuredStayAccent}</em>
        </Heading>
        <div className="stay-listings wide">
          {homeStays.map((stay) => <ListingCard key={stay.id} stay={stay} compact />)}
        </div>
      </section>}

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
        <Gallery className="audience-grid wide" label="Partnership options" mobileOnly manual>
          {[0, 1, 2].map((index) => (
            <article className="audience-card photo-card" key={index}>
              <img src={home[`audience${index}Image`]} alt="" loading="lazy" />
              <div className="audience-card-copy">
                <h3>{home[`audience${index}Title`]}</h3>
                <p>{home[`audience${index}Copy`]}</p>
              </div>
            </article>
          ))}
        </Gallery>
      </section>

      {destinations.length > 0 && <section className="section" id="destinations" aria-labelledby="destinations-title">
        <Heading id="destinations-title" label={home.stayLabel} description={home.stayDescription}>
          {home.stayTitle} <em>{home.stayAccent}</em>
        </Heading>
        <div className="browse-grid browse-destinations wide">
          {destinations.map(({ id, country, name, photo, count }) => {
            const available = count > 0;
            const Card = available ? Link : "article";
            return (
              <Card className="browse-card photo-card" key={id}
                href={available ? `/vip-stay?country=${country.toLowerCase()}#stay-showcase` : undefined}>
                <img src={photo} alt="" loading="lazy" />
                <div className="browse-card-copy">
                  <h3>{name}</h3>
                  <p>{available ? `${count} VIP ${count === 1 ? "Stay" : "Stays"} Listed` : "Coming Soon"}</p>
                </div>
                {available && <span className="browse-card-icon"><StayIcon name="arrow" /></span>}
              </Card>
            );
          })}
        </div>
      </section>}

      <section className="section" id="experiences" aria-labelledby="lifestyle-title">
        <Heading id="lifestyle-title" label={home.experienceLabel} description={home.experienceDescription}>
          {home.experienceTitle} <em>{home.experienceAccent}</em>
        </Heading>
        {experiences.length > 0 && <LifestyleCategoryCards cards={experiences} featured />}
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
