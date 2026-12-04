import { connection } from "next/server";
import { applyFaqContent } from "../cms/fields";
import { getContent } from "../cms/store";
import { lifestyleCategories, lifestyleFaqGroups, lifestyleRequirements } from "../content";
import { FAQ, Gallery } from "../interactions";
import { Heading, Hero, Join, ProgramAbout, PublicPage } from "../site";

export const metadata = {
  title: "VIP Lifestyle",
  description: "Explore Bali experiences and local vendors, from private dining and surf lessons to wellness and island excursions.",
};

export default async function VipLifestylePage() {
  await connection();
  const lifestyle = await getContent("vip-lifestyle");
  const [{ items }] = applyFaqContent(lifestyleFaqGroups, lifestyle);

  return (
    <PublicPage>
      <Hero variant="vip-lifestyle" label="VIP Lifestyle" image={lifestyle.heroImage}
        heading={<><span>{lifestyle.heroTitle}</span> <em>{lifestyle.heroAccent}</em></>}
        description={lifestyle.heroDescription}>
        <a href="#lifestyle-showcase" className="button button-primary">Explore vendors</a>
        <Join intent="vendor" secondary>Join as a vendor</Join>
      </Hero>

      <ProgramAbout id="lifestyle-about-title" content={lifestyle} requirements={lifestyleRequirements} />

      <section className="section lifestyle-showcase" id="lifestyle-showcase" aria-labelledby="lifestyle-showcase-title">
        <div className="section-heading">
          <h2 id="lifestyle-showcase-title">VIP Lifestyle <em>Showcase</em></h2>
          <p className="section-description">Browse the vendor directory for stays at Uluviu Villa. Confirm availability with the provider.</p>
        </div>
        <Gallery className="lifestyle-gallery" label="VIP Lifestyle vendor categories" controls>
          {lifestyleCategories.map(([, key]) => (
            <article className="lifestyle-card" key={key}>
              <img src={lifestyle[`${key}Photo`]} alt="" loading="lazy" />
              <div className="lifestyle-card-copy">
                <h3>{lifestyle[`${key}Title`]}</h3>
                <ul>
                  {lifestyle[`${key}Vendors`].split(/\r?\n/).map((name) => name.trim()).filter(Boolean)
                    .map((name, index) => <li key={index}>{name}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </Gallery>
      </section>

      <section className="section home-faq" aria-labelledby="lifestyle-faq-title">
        <Heading label="FAQ" id="lifestyle-faq-title">VIP Lifestyle <em>questions.</em></Heading>
        <FAQ items={items} />
      </section>
    </PublicPage>
  );
}
