import { loadVendorCampaign, referralPath } from "../../../r/campaign-data";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "../../../interactions";
import { baliToday } from "../../../r/stay-data";
import { PublicPage } from "../../../site";
import { StayIcon } from "../../../stay-icon";
import { bookingDate, bookingDateFormat, validBookingDate } from "../../../vip-stay/booking-selection";
import { displayRate, linePrice, money } from "../../../vip-stay/pricing";
import { loadLifestyleCategory } from "../../category-data";
import { lifestyleCategoryHref } from "../../categories";
import { PackageInclusions } from "../../package-inclusions";
import { CheckoutContact, CheckoutPayment } from "./checkout-contact";
import "../../../vip-stay/[id]/property.css";
import "../../../vip-stay/[id]/review/review.css";

export const metadata = { title: "Checkout | VIP Lifestyle", robots: { index: false } };

export default async function LifestyleCheckoutPage({ params, searchParams }) {
  const [{ category: slug }, query] = await Promise.all([params, searchParams]);
  const vendor = query.campaign === undefined ? null : await loadVendorCampaign(query.campaign);
  if (query.campaign !== undefined && (!vendor || vendor.slug !== slug)) notFound();
  const listing = vendor ? { category: { name: vendor.name }, packages: vendor.packages, providers: [vendor.name] }
    : await loadLifestyleCategory(slug);
  if (!listing) notFound();
  const { category, packages, providers, sample } = listing;
  const offer = packages.find(({ id }) => id === query.package);
  const date = validBookingDate(query.date) && query.date >= baliToday() ? query.date : "";
  const provider = sample ? providers.find((name) => name === query.provider) : offer?.provider;
  const valid = (!vendor || vendor.bookable) && offer && date && (!sample || !providers.length || provider);
  const back = `${vendor ? referralPath(vendor.code) : lifestyleCategoryHref(slug)}#lifestyle-packages`;
  const price = linePrice(offer?.rate, 1);
  const amount = price ? money(price) : "";
  const providerUrl = offer?.url;
  const displayDate = date ? bookingDateFormat.format(bookingDate(date)) : "";
  const canSimulate = price?.currency === "IDR" && price.cents % 100 === 0;

  return <PublicPage>
    <div className="direct-stay-header"><Header current="/vip-lifestyle" /></div>
    <div className="booking-review wide">
      <Link className="review-edit" href={back}><StayIcon name="left" /> Back to packages</Link>
      <p className="eyebrow review-label">VIP Lifestyle</p>
      <h1>Your experience</h1>
      {valid ? <div className="review-layout">
        <div className="review-details">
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
          {!providerUrl && canSimulate && <CheckoutContact />}
        </div>
        <aside className="review-summary booking-summary-card" aria-labelledby="lifestyle-summary-title">
          <h2 id="lifestyle-summary-title">Booking summary</h2>
          <dl className="booking-summary-facts">
            <div><dt>Date</dt><dd>{displayDate}</dd></div>
            <div><dt>Provider</dt><dd>{provider || category.name}</dd></div>
          </dl>
          <ul className="review-price-items"><li><strong>{offer.name}</strong><span>{displayRate(offer.rate)}</span></li></ul>
          {amount && <div className="booking-summary-total"><span>Total</span><strong>{amount}</strong></div>}
          {vendor?.samplePricing && <p className="review-payment-note">Presentation pricing.</p>}
          {providerUrl
            ? <a className="button button-primary review-send" href={providerUrl} target="_blank" rel="noreferrer">Continue with provider <StayIcon name="external" /></a>
            : canSimulate
              ? <><CheckoutPayment name={offer.name} amount={amount} category={slug}
                selection={{ packageId: offer.id, date, provider: provider || "", campaign: vendor?.code }} displayDate={displayDate} provider={provider} />
                <p className="review-payment-note">Simulated payment · no charge.</p></>
              : <p className="review-payment-note">Online payment is unavailable for this package.</p>}
        </aside>
      </div> : <p className="review-empty">{vendor && !vendor.bookable ? "Booking is currently unavailable through this campaign." : "Choose a package and a valid date to continue."}</p>}
    </div>
  </PublicPage>;
}
