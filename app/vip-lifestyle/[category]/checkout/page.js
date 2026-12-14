import { loadVendorCampaign, referralPath } from "../../../r/campaign-data";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "../../../cms/store";
import { Header } from "../../../interactions";
import { baliToday } from "../../../r/stay-data";
import { PublicPage } from "../../../site";
import { StayIcon } from "../../../stay-icon";
import { bookingDate, bookingDateFormat, validBookingDate } from "../../../vip-stay/booking-selection";
import { displayRate, linePrice } from "../../../vip-stay/pricing";
import { loadLifestyleCategory } from "../../category-data";
import { lifestyleCategoryHref } from "../../categories";
import { PackageInclusions } from "../../package-inclusions";
import { LifestyleCheckout } from "./checkout-contact";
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
        samplePricing={vendor?.samplePricing} conciergeEmail={conciergeEmail}>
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
