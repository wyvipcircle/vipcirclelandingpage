import { connection } from "next/server";
import { getContent } from "../cms/store";
import { Ecosystem, Heading, Hero, Join, PublicPage } from "../site";
import { StayIcon } from "../stay-icon";

export const metadata = { title: "About Us", description: "Born in Bali. Meet the idea and the people behind VIPCIRCLE." };

export default async function AboutPage() {
  await connection();
  const about = await getContent("about");
  return (
    <PublicPage>
      <Hero variant="about" image={about.heroImage} heading={<><span><em>{about.heroAccent}</em></span><span>{about.heroTitle}</span></>}
        description={about.heroDescription}>
        <Join>Join the Circle</Join>
        <a href="#vision" className="button button-glass">See our vision</a>
      </Hero>
      <section className="section about-story" aria-labelledby="story-title">
        <div className="section-heading">
          <p className="eyebrow">{about.storyLabel}</p>
          <h2 id="story-title">{about.storyTitle} <em>{about.storyAccent}</em></h2>
        </div>
        <div className="story-copy">
          <p>{about.storyOpening}</p>
          <p>{about.storyBody}</p>
          <strong>{about.storyConclusion}</strong>
        </div>
      </section>
      <section className="idea wide" aria-labelledby="idea-title">
        <img src={about.ideaImage} alt="" loading="lazy" />
        <div>
          <Heading label={about.ideaLabel} id="idea-title"
            description={about.ideaDescription}>
            {about.ideaTitle}<br /> {about.ideaMiddle}<br /> <em>{about.ideaAccent}</em>?
          </Heading>
          <ul className="idea-benefits" role="list">
            <li><StayIcon name="users" /> Creators earn</li>
            <li><StayIcon name="house" /> Properties grow</li>
            <li><StayIcon name="pin" /> Locals get discovered</li>
          </ul>
        </div>
      </section>
      <section className="section" id="vision" aria-labelledby="vision-title">
        <Heading label={about.visionLabel} id="vision-title"
          description={about.visionDescription}>
          {about.visionTitle} <em>{about.visionAccent}</em>
        </Heading>
        <Ecosystem />
      </section>
      <section className="section roots" aria-labelledby="roots-title">
        <Heading label={about.rootsLabel} id="roots-title">{about.rootsTitle}<br /><em>{about.rootsAccent}</em> {about.rootsTail}</Heading>
        <div className="roots-grid wide">
          <article className="photo-card">
            <img src={about.rootsImage} alt={about.rootsAlt} loading="lazy" />
            <div><p className="origin-badge">Born in Bali</p><h3>Where the ideas <em>live.</em></h3>
              <p>{about.rootsStory}</p>
            </div>
          </article>
          <article className="roots-standards">
            <h3>Where it stays <em>accountable.</em></h3>
            <p>{about.rootsStandards}</p>
            <ul><li>Commission paid only when a guest stays</li><li>Every referral tracked in real time</li><li>Verified hotels. Vetted creators.</li></ul>
          </article>
        </div>
      </section>
    </PublicPage>
  );
}
