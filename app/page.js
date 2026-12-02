import Link from "next/link";
import { partners, propertyQuestions, showcase } from "./content";
import { Arrow, FAQ, Gallery, SocialMarks } from "./interactions";
import { Ecosystem, Heading, Hero, Join } from "./site";

const stats = [
  [73, "Say influencer recommendations influenced their travel booking decisions."],
  [84, "Of travelers under 40 report influencer impact on booking choices."],
  [61, "Find travel inspiration through social media."],
];

const audiences = [
  ["For Villas & Hotels", "villa-palem", "Turn influencer exposure into measurable bookings, reach new audiences, and reduce reliance on traditional ads."],
  ["For Influencers", "creator-friends", "Turn your audience into an ongoing business. Earn commissions from eligible villa bookings, local experiences, and services."],
  ["For Local Vendors", "surf-bali", "Connect with travelers already planning their trips, from massages and private dining to surf lessons and airport transfers."],
];

const onboarding = [
  {
    title: "For hotels", intent: "partner", button: "Start Getting Bookings",
    steps: [
      ["Create your profile", "Set up your property with photos, rooms and commission terms. Guided onboarding gets you live fast."],
      ["Partner with creators", "Vetted travel creators discover your hotel and promote it to engaged audiences across social, blogs and video."],
      ["Get direct bookings", "Every referral and booking is tracked in real time. You pay commission only when a guest actually stays."],
    ],
  },
  {
    title: "For creators", intent: "creator", button: "Start Earning Today",
    steps: [
      ["Sign up free", "Create your creator profile in minutes. No fees and no commitments."],
      ["Choose hotels to promote", "Browse verified hotels, get unique tracking links, media bundles and ready-to-use materials."],
      ["Earn on every stay", "Get paid for eligible stays you drive, with clicks, referrals and conversions visible in real time."],
    ],
  },
];

export default function HomePage() {
  return (
    <>
      <Hero variant="home" image="home-coast.webp" heading={<><em>The Future of Travel</em><span>Isn’t Searched. It’s Followed.</span></>}
        description="Influencers are reshaping how travelers discover destinations, book exceptional stays, and experience the world.">
        <Join intent="stay">Join VIP Stay</Join>
        <Join intent="creator" secondary>Join as a VIP Influencer</Join>
      </Hero>

      <section className="partners" aria-labelledby="partners-title">
        <h2 className="eyebrow" id="partners-title">Trusted by 100+ top hospitality brands</h2>
        <ul className="partner-logos">
          {partners.map(({ name, image, width }) => (
            <li key={name} style={{ "--logo-width": `${width}px` }}><img src={`/media/${image}`} alt={name} loading="lazy" /></li>
          ))}
        </ul>
      </section>

      <section className="section" id="ecosystem" aria-labelledby="ecosystem-title">
        <Heading label="The VIPCIRCLE Ecosystem" id="ecosystem-title">Five worlds, one <em>circle.</em></Heading>
        <Ecosystem />
      </section>

      <section className="section" aria-labelledby="travel-title">
        <Heading id="travel-title" label="The New Era of Travel"
          description="Travelers don’t just want somewhere to stay. They want to experience the destinations, villas, restaurants, and adventures they see through creators they trust.">
          Why influencers are a<br /><em>game-changer</em> in travel.
        </Heading>
        <ul className="stat-grid">
          {stats.map(([number, body]) => <li key={number}><p className="stat-number">{number}<em>%</em></p><p>{body}</p></li>)}
        </ul>
        <p className="source-note">Source. <a href="https://partner.expediagroup.com/en-us/resources/research-insights/2025-traveler-value-index">Expedia Group, 2025 Traveler Value Index</a>. Survey of 11,000 adults across 11 markets.</p>
      </section>

      <section className="section" id="for-properties" aria-labelledby="audience-title">
        <Heading label="Why VIPCIRCLE" id="audience-title"
          description="We connect influential creators, exceptional properties, and local experiences in one seamless booking and commission ecosystem.">
          Why <em>vipcircle</em> changes the game
        </Heading>
        <div className="audience-grid wide">
          {audiences.map(([title, image, copy]) => (
            <article key={title} className="photo-card">
              <img src={`/media/${image}.webp`} alt="" loading="lazy" />
              <div><h3>{title}</h3><p>{copy}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="experiences" aria-labelledby="lifestyle-title">
        <Heading id="lifestyle-title" label="VIPCIRCLE Lifestyle" description="Stays, perks and experiences recommended by creators who know Bali best.">
          Live Bali like a <em>VIP.</em>
        </Heading>
        <figure className="lifestyle-photo photo-card wide">
          <img src="/media/lifestyle-club.webp" alt="Illustrative Bali beach club gathering under gold umbrellas" loading="lazy" />
          <figcaption>VIP Access at FINNS Beach Club <small>Illustrative image</small></figcaption>
        </figure>
        <div className="center-action"><Link href="/#showcase" className="button button-primary">Explore VIPCIRCLE Lifestyle <Arrow /></Link></div>
      </section>

      <section className="section showcase" id="showcase" aria-labelledby="showcase-title">
        <Heading label="VIP Community" id="showcase-title" description="Give potential guests a closer look at the stays and experiences your property makes possible.">
          Let your next guests<br /><em>picture</em> themselves here.
        </Heading>
        <Gallery className="creator-gallery" label="Creator showcase">
          {showcase.map(({ title, image, description }) => (
            <figure className="creator-card" key={title}>
              <img className="card-photo" src={`/media/${image}`} alt={description} loading="lazy" />
              <SocialMarks />
              <figcaption>{title}</figcaption>
            </figure>
          ))}
        </Gallery>
      </section>

      <section className="section" id="how-it-works" aria-labelledby="onboarding-title">
        <Heading label="For Hotels & Creators" id="onboarding-title" description="Whether you run a property or tell stories for a living, getting started takes minutes.">
          How it <em>works.</em>
        </Heading>
        <div className="onboarding-grid">
          {onboarding.map(({ title, steps, intent, button }) => (
            <article key={title} className="onboarding">
              <h3>{title}</h3>
              <ol>
                {steps.map(([name, description], index) => <li key={name}><span aria-hidden="true">{index + 1}</span><div><h4>{name}</h4><p>{description}</p></div></li>)}
              </ol>
              <div className="center-action"><Join intent={intent} arrow>{button}</Join></div>
            </article>
          ))}
        </div>
      </section>

      <section className="section home-faq" id="faq" aria-labelledby="faq-title">
        <Heading label="FAQ" id="faq-title" description="Clear answers about fees, commissions, and what a partnership involves.">Frequently Asked <em>Questions.</em></Heading>
        <FAQ items={propertyQuestions} />
      </section>
    </>
  );
}
