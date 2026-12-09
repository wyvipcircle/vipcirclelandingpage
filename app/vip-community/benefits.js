import { Gallery } from "../interactions";

export function CommunityBenefits({ gatheringName, gatheringPhoto }) {
  return (
    <section className="section community-benefits" id="community-benefits" aria-labelledby="community-benefits-title">
      <div className="section-heading">
        <h2 id="community-benefits-title">Inside <em>the Circle.</em></h2>
      </div>

      <Gallery className="community-benefit-grid wide" label="Inside the Circle" mobileOnly>
        <article className="community-benefit community-benefit-hosts">
          <div className="community-benefit-copy">
            <h3>Bali’s VIP Hosts</h3>
            <p>Creators collaborate with a curated collection of Bali villas and boutique hotels, selected for distinctive design, thoughtful hospitality, and a sense of place.</p>
          </div>
          <figure className="community-benefit-visual community-benefit-photo">
            <img src="/media/uluviu.webp" alt="" loading="lazy" />
            <figcaption>VIP Stay</figcaption>
          </figure>
        </article>

        <article className="community-benefit community-benefit-referral">
          <div className="community-benefit-copy">
            <h3>From Recommendation to Reward</h3>
            <p>A trusted recommendation carries value. When travellers make a qualifying booking through a creator’s referral link, the creator can earn a commission.</p>
          </div>
          <div className="community-benefit-visual community-referral-visual">
            <figure className="community-referral-example">
              <figcaption>Referral example</figcaption>
              <ol>
                <li>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m10 14 4-4m-6 6-1 1a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m2 8a3.5 3.5 0 0 0 5 0l4-4a3.5 3.5 0 0 0-5-5l-1 1" strokeLinecap="round" /></svg>
                  Creator referral
                </li>
                <li>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="4" y="6" width="16" height="15" rx="2" /><path d="M8 3v5m8-5v5M4 11h16" strokeLinecap="round" /></svg>
                  Qualifying booking
                </li>
                <li>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="m8.5 12 2.25 2.25 4.75-4.75" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  Creator commission
                </li>
              </ol>
            </figure>
          </div>
        </article>

        <article className="community-benefit community-benefit-gathering">
          <div className="community-benefit-copy">
            <h3>A Seat at the Table</h3>
            <p>Sunset drinks, shared tables, and unhurried conversations. Small gatherings for travel creators and local hosts are in the works in Bali.</p>
          </div>
          <figure className="community-benefit-visual community-benefit-photo community-gathering-visual">
            <img src={gatheringPhoto} alt="" loading="lazy" />
            <figcaption><span>Event preview</span><strong>{gatheringName}</strong></figcaption>
          </figure>
        </article>
      </Gallery>
    </section>
  );
}
