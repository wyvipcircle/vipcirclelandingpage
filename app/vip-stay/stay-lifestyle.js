import { loadVendorDemoPins } from "../cms/managed-catalog";
import { getContent } from "../cms/store";
import { stayExtras } from "./stay-extras";
import { lifestyleCategoryData } from "../vip-lifestyle/category-data";
import { linePrice, money } from "./pricing";
import { mapPoint } from "./trip";

function vendorActivities(category, offers, demoPins) {
  const defaults = lifestyleCategoryData({ ...category, packages: [], managedProviders: undefined }).packages;
  const examples = [950000, 1350000, 1650000].map((price, index) => ({
    id: `sample-${index + 1}`, name: defaults[index]?.name || ["Essential", "Signature", "Private"][index],
    includes: defaults[index]?.includes || [["Standard session"], ["Extended session"], ["Private session"]][index],
    rate: defaults[index]?.rate || money({ currency: "IDR", cents: price * 100 }),
    sampleOffer: true,
  }));
  return (category.managedProviders ?? []).filter((brand) => brand.vendorId).map((brand) => {
    const packages = Array.isArray(brand.packages) ? brand.packages.map((option) => ({
      id: option.id, name: option.name, includes: option.includes, provider: brand.name,
      rate: money({ currency: option.currency, cents: Math.round(Number(option.price) * 100) }),
    })) : [];
    const brandedOffers = offers.filter((offer) => offer.provider === brand.name && linePrice(offer.rate, 1) && !offer.url);
    const published = brand.bookable ? (packages.length ? packages : brandedOffers.slice(0, 3)) : [];
    const available = [...published, ...examples.filter((option) =>
      !published.some(({ name }) => name.toLowerCase() === option.name.toLowerCase()))].slice(0, 3);
    const coordinates = `${brand.latitude},${brand.longitude}`;
    const example = mapPoint(coordinates) ? null : demoPins?.[brand.vendorId];
    return {
      id: `activities-vendor-${brand.vendorId}`, category: category.id, categoryName: category.name,
      name: brand.name, provider: brand.name, vendor: true, vendorId: brand.vendorId,
      depositPercent: brand.depositPercent ?? null, location: brand.location, photo: brand.photo || category.photo,
      gallery: [...new Set([brand.photo, ...(brand.gallery ?? [])].filter(Boolean))],
      coordinates: example?.coordinates || coordinates, demoArea: example?.area,
      packages: available, rate: available[0]?.rate,
    };
  });
}

export async function stayLifestyleActivities(propertyActivities, { includeLocations = false } = {}) {
  const [{ showcaseCards }, demoPins] = await Promise.all([
    getContent("vip-lifestyle"), includeLocations ? loadVendorDemoPins() : null,
  ]);
  const remaining = new Set(propertyActivities);
  const activities = [];
  for (const category of showcaseCards) {
    const { packages, sample } = lifestyleCategoryData(category);
    const vendors = vendorActivities(category, sample ? [] : packages, demoPins);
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
  return [...activities, ...remaining, ...stayExtras];
}
