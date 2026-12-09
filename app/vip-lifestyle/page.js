import { redirect } from "next/navigation";
import { connection } from "next/server";
import { applyFaqContent } from "../cms/fields";
import { getContent } from "../cms/store";
import { lifestyleFaqGroups, lifestyleRequirements } from "../content";
import { FAQ } from "../interactions";
import { Heading, Hero, Join, ProgramAbout, PublicPage } from "../site";

import { LifestyleCategoryCards } from "./category-cards";
import { lifestyleCategoryHref } from "./categories";

export const metadata = {
  title: "VIP Lifestyle",
  description: "Explore Bali experiences and local vendors, from private dining and surf lessons to wellness and island excursions.",
};

export default async function VipLifestylePage({ searchParams }) {
  await connection();
  const [lifestyle, { category }] = await Promise.all([getContent("vip-lifestyle"), searchParams]);
  const selected = lifestyle.showcaseCards.find((card) => card.id === category);
  if (selected) redirect(lifestyleCategoryHref(selected.id));
  const cards = lifestyle.showcaseCards;
  const [{ items }] = applyFaqContent(lifestyleFaqGroups, lifestyle);

  return (
    <PublicPage>
      <Hero variant="vip-lifestyle" label="VIP Lifestyle" image={lifestyle.heroImage}
        heading={<><span>{lifestyle.heroTitle}</span><span><em>{lifestyle.heroAccent}</em></span></>}
        description={lifestyle.heroDescription}>
        {cards.length > 0 && <a href="#lifestyle-showcase" className="button button-primary">Explore experiences</a>}
        <Join intent="vendor" secondary={cards.length > 0}>Join as a vendor</Join>
      </Hero>

      {cards.length > 0 && <section className="section" id="lifestyle-showcase" aria-labelledby="lifestyle-showcase-title">
        <Heading id="lifestyle-showcase-title" label="VIP Lifestyle">
          Experiences <em>across Bali.</em>
        </Heading>
        <LifestyleCategoryCards cards={cards} />
      </section>}

      <ProgramAbout id="lifestyle-about-title" content={lifestyle} requirements={lifestyleRequirements} />

      <section className="section home-faq" aria-labelledby="lifestyle-faq-title">
        <Heading label="FAQ" id="lifestyle-faq-title">VIP Lifestyle <em>questions.</em></Heading>
        <FAQ items={items} />
      </section>
    </PublicPage>
  );
}
