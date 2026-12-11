import Link from "next/link";
import { connection } from "next/server";
import { applyFaqContent } from "../cms/fields";
import { getContent } from "../cms/store";
import { vipStayFaqGroups, vipStayRequirements } from "../content";
import { FAQ } from "../interactions";
import { Heading, Hero, Join, ProgramAbout, PublicPage } from "../site";
import { ListingCarousel } from "./listing-carousel";
import { ListingCard } from "./listing-card";
import { countryName, stayDestinations } from "./listings";

export const metadata = {
  title: "VIP Stay",
  description: "Browse villas, hotels, and resorts and request your booking directly with VIPCIRCLE.",
};

function listingColumns(cards) {
  const featured = ["villa palem", "uluviu", "villa bugis"];
  const selected = featured.flatMap((name) => cards.filter((card) => card.name.trim().toLowerCase() === name));
  const sorted = [...selected, ...cards.filter((card) => !selected.includes(card))];
  const firstRowLength = Math.min(3, Math.ceil(sorted.length / 2));
  return [
    ...sorted.slice(0, firstRowLength).flatMap((card, index) => [card, sorted[index + firstRowLength]].filter(Boolean)),
    ...sorted.slice(firstRowLength * 2),
  ];
}

export default async function VipStayPage({ searchParams }) {
  await connection();
  const [stay, query] = await Promise.all([getContent("vip-stay"), searchParams]);
  const country = typeof query.country === "string" ? query.country.toUpperCase() : "";
  const countryLabel = countryName(country);
  const cards = country ? stay.showcaseCards.filter((card) => card.country === country) : stay.showcaseCards;
  const destinations = stayDestinations(stay.showcaseCards);
  const [{ items }] = applyFaqContent(vipStayFaqGroups, stay);

  return (
    <PublicPage>
      <Hero variant="vip-stay" label="VIP Stay" image={stay.heroImage}
        heading={<><span>{stay.heroTitle}</span><span><em>{stay.heroAccent}</em></span></>}
        description={stay.heroDescription}>
        <a href="#stay-showcase" className="button button-primary">Explore stays</a>
        <Join intent="partner" secondary>List your property</Join>
      </Hero>

      <section className="section stay-showcase" id="stay-showcase" aria-labelledby="stay-listings-title">
        <Heading id="stay-listings-title" label={countryLabel ? `${stay.listingsLabel} · ${countryLabel}` : stay.listingsLabel}
          description={stay.listingsDescription}>
          {stay.listingsTitle} <em>{stay.listingsAccent}</em>
        </Heading>
        {(destinations.length > 1 || country) && <nav className="listing-filters" aria-label="Filter stays by country">
          <Link href="/vip-stay#stay-showcase" aria-current={country ? undefined : "page"}>All stays</Link>
          {destinations.map((destination) => (
            <Link key={destination.country} href={`/vip-stay?country=${destination.country.toLowerCase()}#stay-showcase`}
              aria-current={country === destination.country ? "page" : undefined}>{destination.name}</Link>
          ))}
        </nav>}
        {cards.length ? <ListingCarousel key={country}>
          {listingColumns(cards).map((card) => <ListingCard stay={card} key={card.id} />)}
        </ListingCarousel> : <p className="listing-empty">No stays are listed for this selection yet.</p>}
      </section>

      <ProgramAbout id="stay-about-title" content={stay} requirements={vipStayRequirements} />

      <section className="section home-faq" aria-labelledby="stay-faq-title">
        <Heading label="FAQ" id="stay-faq-title">VIP Stay <em>questions.</em></Heading>
        <FAQ items={items} />
      </section>
    </PublicPage>
  );
}
