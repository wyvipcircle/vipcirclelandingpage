import { connection } from "next/server";
import { applyFaqContent } from "../cms/fields";
import { getContent } from "../cms/store";
import { vipStayFaqGroups, vipStayProperties, vipStayRequirements } from "../content";
import { FAQ, Gallery } from "../interactions";
import { Heading, Hero, Join, ProgramAbout, PublicPage } from "../site";

export const metadata = {
  title: "VIP Stay",
  description: "Discover how VIP Stay connects Bali villas, hotels, and resorts with travel creators and direct bookings.",
};

export default async function VipStayPage() {
  await connection();
  const stay = await getContent("vip-stay");
  const [{ items }] = applyFaqContent(vipStayFaqGroups, stay);

  return (
    <PublicPage>
      <Hero variant="vip-stay" label="VIP Stay" image={stay.heroImage}
        heading={<><span>{stay.heroTitle}</span> <em>{stay.heroAccent}</em></>}
        description={stay.heroDescription}>
        <Join intent="partner">List your property</Join>
        <a href="#stay-showcase" className="button button-glass">Explore the showcase</a>
      </Hero>

      <ProgramAbout id="stay-about-title" content={stay} requirements={vipStayRequirements} />

      <section className="section stay-showcase" id="stay-showcase" aria-labelledby="stay-showcase-title">
        <div className="section-heading">
          <h2 id="stay-showcase-title">VIP Stay <em>Showcase</em></h2>
          {stay.showcasePreview && <p className="section-description">Showcase preview. Properties shown are examples.</p>}
        </div>
        <Gallery className="stay-gallery" label="VIP Stay properties" mobileOnly>
          {vipStayProperties.map((property, index) => (
            <figure className="stay-card" key={property.photo}>
              <img className="stay-card-photo" src={stay[`property${index}Photo`]} alt="" loading="lazy" />
              <img className="stay-card-logo" src={stay[`property${index}Logo`]} alt="" loading="lazy" />
              <figcaption>{stay[`property${index}Name`]}</figcaption>
            </figure>
          ))}
        </Gallery>
      </section>

      <section className="section home-faq" aria-labelledby="stay-faq-title">
        <Heading label="FAQ" id="stay-faq-title">VIP Stay <em>questions.</em></Heading>
        <FAQ items={items} />
      </section>
    </PublicPage>
  );
}
