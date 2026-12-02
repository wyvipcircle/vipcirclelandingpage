import { Ecosystem, Heading, Hero, Join } from "../site";

export const metadata = { title: "About Us", description: "Born in Bali. Meet the idea and the people behind VIPCIRCLE." };

export default function AboutPage() {
  return (
    <>
      <Hero variant="about" image="about-cabana.webp" heading={<><em>Every great trip</em><span>has a circle behind it.</span></>}
        description="The creators who inspire it, the villas that host it, the locals who make it unforgettable. This is why we built VIPCIRCLE.">
        <Join>Join the Circle</Join>
        <a href="#vision" className="button button-glass">See our vision</a>
      </Hero>
      <section className="section about-story" aria-labelledby="story-title">
        <div className="section-heading">
          <p className="eyebrow">Why We Started</p>
          <h2 id="story-title">Travel moved to creators. The system <em>didn’t.</em></h2>
        </div>
        <div className="story-copy">
          <p>Somewhere along the way, a trip stopped starting with a search bar. It started with a reel, a story, a friend’s tip from a rooftop in Canggu.</p>
          <p>Up close in Bali, we saw the gap. Creators sent guests to villas and earned nothing. Hosts paid for exposure they couldn’t measure. And the chefs, therapists and surf coaches who make a stay unforgettable never reached the traveler at all.</p>
          <strong>Everyone was helping the trip happen. No one was sharing in it.</strong>
        </div>
      </section>
      <section className="idea wide" aria-labelledby="idea-title">
        <img src="/media/shared-idea.webp" alt="" loading="lazy" />
        <div>
          <Heading label="The Idea" id="idea-title"
            description="That question became VIPCIRCLE, one ecosystem where creators earn, properties get measurable bookings, and local vendors meet travelers who are already on their way. Commission is paid only when a guest actually stays.">
            What if everyone who<br /> makes a trip happen<br /> <em>shared in it</em>?
          </Heading>
          <ul><li>Creators earn</li><li>Properties grow</li><li>Locals get discovered</li></ul>
        </div>
      </section>
      <section className="section" id="vision" aria-labelledby="vision-title">
        <Heading label="Our Vision" id="vision-title"
          description="Our vision is simple. The people who inspire travel, host it and shape it belong in the same circle. VIPCIRCLE starts with stays and lifestyle, and grows into community, access and rewards.">
          One circle. Every part of the <em>trip.</em>
        </Heading>
        <Ecosystem />
      </section>
      <section className="section roots" aria-labelledby="roots-title">
        <Heading label="Our Roots" id="roots-title">Ideas from the island.<br /><em>Standards</em> from the U.S.</Heading>
        <div className="roots-grid wide">
          <article className="photo-card">
            <img src="/media/bali-origins.webp" alt="Illustration of friends meeting in a Bali pavilion" loading="lazy" />
            <div><p className="origin-badge">Born in Bali</p><h3>Where the ideas <em>live.</em></h3>
              <p>Bali is where creators, villa hosts and local vendors already cross paths over morning coffee, at sunset, and mid-shoot. Every idea behind VIPCIRCLE began in conversations like these, on the island, with the people we build for.</p>
            </div>
          </article>
          <article className="roots-standards">
            <h3>Where it stays <em>accountable.</em></h3>
            <p>Ideas are born on the island, but VIPCIRCLE is run to the standards of a U.S. company. Clear terms, tracked bookings and confirmed payouts, so every partner can trust the circle.</p>
            <ul><li>Commission paid only when a guest stays</li><li>Every referral tracked in real time</li><li>Verified hotels. Vetted creators.</li></ul>
          </article>
        </div>
      </section>
    </>
  );
}
