import { getContent } from "../cms/store";
import { loadVendorDemoPins } from "../cms/managed-catalog";
import { vendorMapLocation } from "../vip-lifestyle/map-preview/locations";
import { stayExtras } from "./stay-extras";
import { lifestyleCategoryData } from "../vip-lifestyle/category-data";
import { vendorPackageOffer } from "../vip-lifestyle/vendor-packages";
import { baliPin } from "./map-locations";

function vendorActivities(category) {
  return (category.managedProviders ?? []).filter((brand) => brand.vendorId).map((brand) => {
    const packages = brand.bookable ? (brand.websitePackages ?? brand.packages ?? []).map((item) => ({
      ...vendorPackageOffer(item), provider: brand.name,
    })) : [];
    const coordinates = `${brand.latitude},${brand.longitude}`;
    return {
      id: `activities-vendor-${brand.vendorId}`, category: category.id, categoryName: category.name,
      name: brand.name, provider: brand.name, vendor: true, vendorId: brand.vendorId,
      depositPercent: brand.depositPercent ?? null, location: brand.location, photo: brand.photo || category.photo,
      gallery: [...new Set([brand.photo, ...(brand.gallery ?? [])].filter(Boolean))],
      coordinates, mapMode:brand.mapMode, worthJourney:brand.worthJourney === true,
      packages, rate: packages[0]?.rate,
    };
  });
}

export async function stayLifestyleActivities(propertyActivities, { includeVendorPins = false } = {}) {
  const { showcaseCards } = await getContent("vip-lifestyle");
  const remaining = new Set(propertyActivities);
  const activities = [];
  for (const category of showcaseCards) {
    const { packages, sample } = lifestyleCategoryData(category);
    const vendors = vendorActivities(category);
    activities.push(...vendors);
    function vendorTerms(provider) {
      const matching = vendors.filter((vendor) => vendor.provider === provider);
      return matching.length === 1 ? { vendorId: matching[0].vendorId, depositPercent: matching[0].depositPercent } : {};
    }
    const local = propertyActivities.filter((item) => item.category === category.id ||
      (!item.category && item.photo && item.photo === category.photo));
    if (local.length) {
      for (const item of local) {
        if (!remaining.delete(item)) continue;
        activities.push({
          ...item, ...vendorTerms(item.provider), category: category.id, categoryName: category.name, legacyOnly: vendors.length > 0,
          ...(item.packages && { packages: item.packages.map((offer) => ({ ...offer, ...vendorTerms(offer.provider) })) }),
        });
      }
      continue;
    }
    if (!packages.length) continue;
    activities.push({
      id: `${sample ? "preview-activity" : "activities"}-category-${category.id}`,
      category: category.id, categoryName: category.name, name: category.name, photo: category.photo,
      preview: sample, rate: packages[0].rate, legacyOnly: vendors.length > 0,
      packages: packages.map(({ id, name, includes, rate, provider, image }) => ({
        id, name: provider ? `${name} · ${provider}` : name, provider, includes, rate, image, ...vendorTerms(provider),
      })),
    });
  }
  if (includeVendorPins) {
    const vendors = activities.filter(item => item.vendor && item.vendorId);
    const needsPreview = vendors.some(item => item.mapMode !== "fixed" || !baliPin(item.coordinates));
    const savedPins = needsPreview ? await loadVendorDemoPins() : null;
    for (const vendor of vendors) {
      vendor.mapPin = { ...vendorMapLocation(vendor, savedPins), id: vendor.id };
    }
  }
  return [...activities, ...remaining, ...stayExtras];
}
