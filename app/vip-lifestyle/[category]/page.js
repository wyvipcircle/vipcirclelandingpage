import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { loadVendorDemoPins } from "../../cms/managed-catalog";
import { vendorPreviewLocations } from "../map-preview/locations";
import { baliToday } from "../../r/stay-data";
import { Hero, PublicPage } from "../../site";
import { StayIcon } from "../../stay-icon";
import { CategoryOffers } from "../category-offers";
import { loadLifestyleCategory } from "../category-data";
import "../../vip-stay/[id]/property.css";
import { VendorMap } from "../vendor-map";

export async function generateMetadata({ params }) {
  const { category } = await loadLifestyleCategory((await params).category) || {};
  if (!category) return {};
  return {
    title: `${category.name} | VIP Lifestyle`,
    description: category.description || `Explore ${category.name} with VIPCIRCLE.`,
  };
}

export default async function LifestyleCategoryPage({ params }) {
  await connection();
  const listing = await loadLifestyleCategory((await params).category, { vendorCheckout: true });
  if (!listing) notFound();
  const { category, packages, providers, sample, vendorSelection, mapLocations } = listing;
  const needsPreview = category.managedProviders?.length && mapLocations.some(({position}) => !position);
  const locations = needsPreview ? vendorPreviewLocations([category], await loadVendorDemoPins()) : mapLocations;

  return <PublicPage>
    <div className="lifestyle-category-page">
      <Hero variant="vip-lifestyle" label="VIP Lifestyle" image={category.photo}
        heading={category.name} description={category.description}>
        <a href="#vendor-locations" className="button button-glass">View vendor locations</a>
        <a href="#lifestyle-packages" className="button button-primary">Explore packages</a>
      </Hero>
      <div className="wide lifestyle-category-content">
        <Link className="lifestyle-back" href="/vip-lifestyle#lifestyle-showcase">
          <StayIcon name="left" /> All VIP Lifestyle categories
        </Link>
        <VendorMap locations={locations} overview />
        <CategoryOffers providers={providers} packages={packages} sample={sample} vendorSelection={vendorSelection} category={category.id} today={baliToday()} />
      </div>
    </div>
  </PublicPage>;
}
