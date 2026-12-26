import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "../../../cms/store";
import { Header } from "../../../interactions";
import { PublicPage } from "../../../site";
import { StayIcon } from "../../../stay-icon";
import { bookingDate, bookingDateFormat } from "../../../vip-stay/booking-selection";
import { displayRate } from "../../../vip-stay/pricing";
import { PackageInclusions } from "../../package-inclusions";
import { loadCheckoutSelection } from "./selection";
import { shopifyTestEnabled } from "../../../shopify/test-checkout";
import { LifestyleCheckout } from "./checkout-contact";
import "../../../vip-stay/[id]/property.css";
import "../../../vip-stay/[id]/review/review.css";

export const metadata = { title: "Checkout | VIP Lifestyle", robots: { index: false } };

export default async function LifestyleCheckoutPage({ params, searchParams }) {
  const [{ category: slug }, query] = await Promise.all([params, searchParams]);
  const checkout = await loadCheckoutSelection(slug, query);
  if (!checkout) notFound();
  const { vendor, vendorId, depositPercent, category, offer, date, provider, valid, back, price } = checkout;
  const { email: conciergeEmail } = await getContent("footer");
  const providerUrl = offer?.url;
  const displayDate = date ? bookingDateFormat.format(bookingDate(date)) : "";
  const canSimulate = price?.currency === "IDR" && price.cents % 100 === 0;

  return <PublicPage>
    <div className="direct-stay-header"><Header current="/vip-lifestyle" /></div>
    <div className="booking-review wide">
      <Link className="review-edit" href={back}><StayIcon name="left" /> Back to packages</Link>
      <p className="eyebrow review-label">VIP Lifestyle</p>
      <h1>Your experience</h1>
      {valid ? <LifestyleCheckout name={offer.name} price={price} rate={displayRate(offer.rate)} category={slug}
        selection={{ packageId: offer.id, date, provider: provider || "", campaign: vendor?.code }}
        displayDate={displayDate} provider={provider || category.name} providerUrl={providerUrl} canSimulate={canSimulate}
        depositPercent={depositPercent} shopifyCheckout={shopifyTestEnabled() && Boolean(vendorId) && price?.cents > 0} samplePricing={vendor?.samplePricing} conciergeEmail={conciergeEmail}>
        <section className="review-section">
          <h2>Experience details</h2>
          <div className="review-property">
            {offer.image && <img src={offer.image} alt="" />}
            <div><p>{provider || category.name}</p><h3>{offer.name}</h3>{offer.description && <p>{offer.description}</p>}</div>
          </div>
          <dl className="review-dates"><div><dt>Date</dt><dd>{displayDate}</dd></div></dl>
          {vendor?.creator && <p className="review-attribution">Recommended by <strong>{vendor.creator.name}</strong></p>}
          <PackageInclusions includes={offer.includes} />
        </section>
      </LifestyleCheckout> : <p className="review-empty">{vendor && !vendor.bookable ? "Booking is currently unavailable through this campaign." : "Choose a package and a valid date to continue."}</p>}
    </div>
  </PublicPage>;
}
