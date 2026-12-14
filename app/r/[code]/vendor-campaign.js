import "leaflet/dist/leaflet.css";
import { Header } from "../../interactions";
import { PublicPage } from "../../site";
import { StayIcon } from "../../stay-icon";
import { CategoryOffers } from "../../vip-lifestyle/category-offers";
import { VendorMap } from "../../vip-lifestyle/vendor-map";
import { PropertyGallery } from "../../vip-stay/[id]/property-gallery";
import { CampaignAvailability, RecommendedBy } from "./recommended-by";
import { ReferralVisit } from "./referral-visit";
import { baliToday, httpsUrl } from "../stay-data";
import "../../vip-stay/[id]/property.css";

export function VendorCampaign({ vendor }) {
  const gallery = (vendor.gallery || []).map(httpsUrl).filter(Boolean);
  const photos = [...new Set([...(vendor.photo_url ? [vendor.photo_url] : []), ...gallery,
    ...(!vendor.photo_url && !gallery.length && vendor.photo ? [vendor.photo] : [])])]
    .map((src) => ({ src, alt: vendor.name }));
  const points = vendor.latitude != null && vendor.longitude != null
    ? [{ id: vendor.vendor_id, name: vendor.name, position: [Number(vendor.latitude), Number(vendor.longitude)], photo: vendor.photo }]
    : [];

  return <PublicPage>
    <div className="direct-stay-header"><Header current="/vip-lifestyle" /></div>
    {vendor.bookable && <ReferralVisit code={vendor.code} type="vendor" />}
    <article className="direct-stay wide campaign-vendor">
      {photos.length > 0 && <PropertyGallery photos={photos} name={vendor.name} subject="vendor" />}
      <div className="property-intro">
        <div>
          <p className="eyebrow">VIP Lifestyle</p>
          <h1>{vendor.name}</h1>
          {vendor.location && <p className="listing-location"><StayIcon name="pin" />{vendor.location}</p>}
        </div>
        {vendor.bookable && vendor.packages.length > 0 && <a className="button button-primary" href="#lifestyle-packages">
          Explore packages <StayIcon name="arrow" />
        </a>}
      </div>
      <RecommendedBy creator={vendor.creator} poster={photos[0]?.src} />
      <CampaignAvailability campaign={vendor} today={baliToday()} />
      {vendor.description && <section className="trip-section">
        <h2>About the vendor</h2>
        <p className="trip-body-copy">{vendor.description}</p>
      </section>}
      <CategoryOffers providers={[]} packages={vendor.packages} category={vendor.slug} today={baliToday()}
        campaign={vendor.code} vendorPhotos={[vendor.photo_url, ...gallery].filter(Boolean)} bookable={vendor.bookable} samplePricing={vendor.samplePricing} />
      {points.length > 0 ? <VendorMap locations={points} /> : vendor.location && <section className="trip-section">
        <h2>Location</h2><p className="trip-body-copy">{vendor.location}</p>
        <a className="button" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(vendor.name + ", " + vendor.location)}`}
          target="_blank" rel="noopener noreferrer">Search on Google Maps <StayIcon name="external" /></a>
      </section>}
    </article>
  </PublicPage>;
}
