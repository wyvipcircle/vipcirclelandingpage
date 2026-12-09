import { connection } from "next/server";
import { applyFaqContent } from "../cms/fields";
import { getContent } from "../cms/store";
import { lifestyleFaqGroups, lifestyleRequirements } from "../content";
import { FAQ, Gallery } from "../interactions";
import { Heading, Hero, Join, ProgramAbout, PublicPage } from "../site";

export const metadata = {
  title: "VIP Lifestyle",
  description: "Explore Bali experiences and local vendors, from private dining and surf lessons to wellness and island excursions.",
};

export default async function VipLifestylePage() {
  await connection();
  const lifestyle = await getContent("vip-lifestyle");
  const cards = lifestyle.showcaseCards;
  const [{ items }] = applyFaqContent(lifestyleFaqGroups, lifestyle);

  return (
    <PublicPage>
      <Hero variant="vip-lifestyle" label="VIP Lifestyle" image={lifestyle.heroImage}
        heading={<><span>{lifestyle.heroTitle}</span><span><em>{lifestyle.heroAccent}</em></span></>}
        description={lifestyle.heroDescription}>
        {cards.length > 0 && <a href="#lifestyle-showcase" className="button button-primary">Explore vendors</a>}
        <Join intent="vendor" secondary={cards.length > 0}>Join as a vendor</Join>
      </Hero>

      <ProgramAbout id="lifestyle-about-title" content={lifestyle} requirements={lifestyleRequirements} />

      {cards.length > 0 && <section className="section lifestyle-showcase" id="lifestyle-showcase" aria-labelledby="lifestyle-showcase-title">
        <div className="section-heading">
          <h2 id="lifestyle-showcase-title">VIP Lifestyle <em>Showcase</em></h2>
          <p className="section-description">Browse the vendor directory for stays at Uluviu Villa. Confirm availability with the provider.</p>
        </div>
        <Gallery className="lifestyle-gallery" label="VIP Lifestyle vendor categories">
          {cards.map(({ id, name, photo, vendors }) => (
            <article className="lifestyle-card" key={id}>
              <img src={photo} alt="" loading="lazy" />
              <div className="lifestyle-card-copy">
                <h3>{name}</h3>
                <ul>
                  {vendors.split(/\r?\n/).map((vendor) => vendor.trim()).filter(Boolean)
                    .map((vendor, index) => <li key={index}>{vendor}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </Gallery>
      </section>}

      <section className="section home-faq" aria-labelledby="lifestyle-faq-title">
        <Heading label="FAQ" id="lifestyle-faq-title">VIP Lifestyle <em>questions.</em></Heading>
        <FAQ items={items} />
      </section>
    </PublicPage>
  );
}
