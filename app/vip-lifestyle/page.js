import Link from "next/link";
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

export default async function VipLifestylePage({ searchParams }) {
  await connection();
  const [lifestyle, { category }] = await Promise.all([getContent("vip-lifestyle"), searchParams]);
  const selected = lifestyle.showcaseCards.find((card) => card.id === category);
  const cards = selected ? [selected] : lifestyle.showcaseCards;
  const [{ items }] = applyFaqContent(lifestyleFaqGroups, lifestyle);

  return (
    <PublicPage>
      <Hero variant="vip-lifestyle" label="VIP Lifestyle" image={lifestyle.heroImage}
        heading={<><span>{lifestyle.heroTitle}</span><span><em>{lifestyle.heroAccent}</em></span></>}
        description={lifestyle.heroDescription}>
        {cards.length > 0 && <a href="#lifestyle-showcase" className="button button-primary">Explore vendors</a>}
        <Join intent="vendor" secondary={cards.length > 0}>Join as a vendor</Join>
      </Hero>

      {cards.length > 0 && <section className="section lifestyle-showcase" id="lifestyle-showcase" aria-labelledby="lifestyle-showcase-title">
        <div className="section-heading">
          <h2 id="lifestyle-showcase-title">VIP Lifestyle <em>{selected?.name ?? "Showcase"}</em></h2>
          <p className="section-description">Browse local experiences and confirm availability with the provider.</p>
          {selected && <Link className="lifestyle-all" href="/vip-lifestyle#lifestyle-showcase">View all lifestyle categories</Link>}
        </div>
        <Gallery className="lifestyle-gallery" label="VIP Lifestyle vendor categories" key={selected?.id ?? "all"}>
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

      <ProgramAbout id="lifestyle-about-title" content={lifestyle} requirements={lifestyleRequirements} />

      <section className="section home-faq" aria-labelledby="lifestyle-faq-title">
        <Heading label="FAQ" id="lifestyle-faq-title">VIP Lifestyle <em>questions.</em></Heading>
        <FAQ items={items} />
      </section>
    </PublicPage>
  );
}
