import { connection } from "next/server";
import { applyFaqContent } from "../cms/fields";
import { getContent } from "../cms/store";
import { vipStayFaqGroups, vipStayRequirements } from "../content";
import { FAQ, Gallery } from "../interactions";
import { Heading, Hero, Join, ProgramAbout, PublicPage } from "../site";

export const metadata = {
  title: "VIP Stay",
  description: "Discover how VIP Stay connects Bali villas, hotels, and resorts with travel creators and direct bookings.",
};

export default async function VipStayPage() {
  await connection();
  const stay = await getContent("vip-stay");
  const cards = stay.showcaseCards;
  const [{ items }] = applyFaqContent(vipStayFaqGroups, stay);

  return (
    <PublicPage>
      <Hero variant="vip-stay" label="VIP Stay" image={stay.heroImage}
        heading={<><span>{stay.heroTitle}</span><span><em>{stay.heroAccent}</em></span></>}
        description={stay.heroDescription}>
        <Join intent="partner">List your property</Join>
        {cards.length > 0 && <a href="#stay-showcase" className="button button-glass">Explore the showcase</a>}
      </Hero>

      <ProgramAbout id="stay-about-title" content={stay} requirements={vipStayRequirements} />

      {cards.length > 0 && <section className="section stay-showcase" id="stay-showcase" aria-labelledby="stay-showcase-title">
        <div className="section-heading">
          <h2 id="stay-showcase-title">VIP Stay <em>Showcase</em></h2>
          {stay.showcasePreview && <p className="section-description">Showcase preview. Properties shown are examples.</p>}
        </div>
        <Gallery className="stay-gallery" label="VIP Stay properties" mobileOnly>
          {cards.map(({ id, name, photo, logo }) => (
            <figure className="stay-card" key={id}>
              <img className="stay-card-photo" src={photo} alt="" loading="lazy" />
              {logo && <img className="stay-card-logo" src={logo} alt="" loading="lazy" />}
              <figcaption>{name}</figcaption>
            </figure>
          ))}
        </Gallery>
      </section>}

      <section className="section home-faq" aria-labelledby="stay-faq-title">
        <Heading label="FAQ" id="stay-faq-title">VIP Stay <em>questions.</em></Heading>
        <FAQ items={items} />
      </section>
    </PublicPage>
  );
}
