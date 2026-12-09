import { Gallery } from "../interactions";
import { IllustratedCard } from "../illustrated-card";

const benefits = [
  {
    image: "/media/community-vip-hosts.webp",
    title: "Bali’s VIP Hosts",
    description: "Creators collaborate with a curated collection of Bali villas and boutique hotels, selected for distinctive design, thoughtful hospitality, and a sense of place.",
  },
  {
    image: "/media/community-referral-rewards.webp",
    title: "From Recommendation to Reward",
    description: "A trusted recommendation carries value. When travellers make a qualifying booking through a creator’s referral link, the creator can earn a commission.",
  },
  {
    image: "/media/community-shared-table.webp",
    title: "A Seat at the Table",
    description: "Sunset drinks, shared tables, and unhurried conversations. Small gatherings for travel creators and local hosts are in the works in Bali.",
  },
];

export function CommunityBenefits() {
  return (
    <section className="section community-benefits" id="community-benefits" aria-labelledby="community-benefits-title">
      <div className="section-heading">
        <h2 id="community-benefits-title">Inside <em>the Circle.</em></h2>
      </div>

      <Gallery className="community-benefit-grid wide" label="Inside the Circle" mobileOnly>
        {benefits.map((benefit) => (
          <IllustratedCard key={benefit.image} className="community-benefit" {...benefit} />
        ))}
      </Gallery>
    </section>
  );
}
