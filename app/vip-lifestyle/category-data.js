import { createHash } from "node:crypto";
import { getContent } from "../cms/store";
import { lifestyleCategories } from "../content";
import { shopifyTestEnabled } from "../shopify/test-checkout";
import { money } from "../vip-stay/pricing";
import { mapPoint } from "../vip-stay/trip";
import { providerLocations } from "./provider-locations";
import { lifestyleEditorial } from "./categories";

const sampleOffers = {
  nightlife: [[650000, "Oceanfront daybed", "Pool access"], [800000, "Sunset table", "Drinks and small plates"], [1250000, "Reserved lounge", "Evening music set"]],
  spa: [[550000, "Balinese massage", "Herbal tea"], [850000, "Body polish", "Restorative massage"], [1100000, "Side-by-side massage", "Private treatment room"]],
  surf: [[650000, "Board and beach practice", "In-water coaching"], [900000, "Private coaching", "Wave selection and timing"], [1100000, "Guided surf session", "Video review"]],
  coworking: [[200000, "Shared workspace", "Wi-Fi and call area"], [450000, "Private studio", "Space for calls and recording"], [850000, "Team meeting room", "Break area"]],
  dining: [[950000, "Private chef", "Seasonal villa dinner"], [1350000, "Chef-led tasting", "Multi-course menu"], [1650000, "Shared menu", "Celebration table setup"]],
  photography: [[1300000, "Guided portrait session", "Soft-light location"], [1800000, "Editorial photo shoot", "Villa and lifestyle coverage"], [2500000, "Private event coverage", "Short-form film"]],
  excursions: [[1200000, "Coastal itinerary", "Swim and lunch stops"], [1350000, "Snorkeling guide", "Snorkeling equipment"], [1750000, "Coastal trip", "Sunset itinerary"]],
  tours: [[750000, "Private morning guide", "Viewpoint and breakfast stop"], [900000, "Village tour", "Artisan workshop visit"], [1250000, "Private guide", "Custom itinerary"]],
  yoga: [[450000, "Private villa session", "Guided morning flow"], [550000, "Prop-supported practice", "Guided breathwork"], [650000, "Small-group studio session", "Options for different levels"]],
  fitness: [[400000, "One-to-one coaching", "Personal training session"], [650000, "Coached session for two", "Individual load adjustments"], [550000, "Guided mobility work", "Recovery routine"]],
  cooking: [[650000, "Hands-on cooking class", "Balinese meal"], [800000, "Market visit with your host", "Guided lunch preparation"], [1100000, "Private chef instruction", "Cooking at your villa"]],
  workshops: [[450000, "Clay hand-building", "Guided bowl making"], [550000, "Wax-resist batik", "Take-home fabric"], [950000, "Ring-making lesson", "Silver shaping and polishing"]],
};

export async function loadLifestyleCategory(id, { vendorCheckout = false } = {}) {
  const { showcaseCards } = await getContent("vip-lifestyle");
  const category = showcaseCards.find((card) => card.id === id);
  if (!category) return null;
  const listing = lifestyleCategoryData(category);
  if (!vendorCheckout || !Array.isArray(category.managedProviders)) return listing;
  const testCheckout = shopifyTestEnabled();
  const examples = testCheckout ? lifestyleCategoryData({ ...category, packages: [], managedProviders: undefined }).packages : [];
  const offers = category.managedProviders.filter((brand) => brand.vendorId).flatMap((brand) => {
    const managed = brand.bookable ? (brand.packages ?? []).map((item) => ({
      id: item.id, name: item.name, includes: item.includes,
      rate: money({ currency: item.currency, cents: Math.round(Number(item.price) * 100) }),
    })) : [];
    const published = listing.packages.filter((offer) => !listing.sample && offer.provider === brand.name);
    const packages = managed.length ? managed : published.length ? published : examples.map((offer) => ({ ...offer, sampleOffer: true }));
    return packages.map((offer) => ({
      ...offer,
      id: `${brand.vendorId}-${offer.id}`,
      vendorId: brand.vendorId,
      provider: brand.name,
      image: brand.photo || offer.image || category.photo,
    }));
  });
  return { ...listing, packages: offers, legacyPackages: listing.packages, legacySample: listing.sample, sample: false, vendorSelection: true };
}

export function lifestyleCategoryData(category) {
  const { id } = category;

  const editorial = Object.hasOwn(lifestyleEditorial, id) ? lifestyleEditorial[id] : null;
  const sample = category.packages.length === 0 && Boolean(editorial);
  const offers = sample ? editorial.previewPackages.map(([name, description, file], index) => {
    const [amount, ...includes] = sampleOffers[id]?.[index] ?? [];
    return { name, description, image: file && `/media/${file}`, rate: amount ? `IDR ${amount.toLocaleString("en-US")}` : "", includes };
  }) : category.packages.map((entry) => ({
    ...entry, includes: (entry.includes || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean),
  }));
  const vendors = (category.vendors || "").trim();
  const defaultVendors = lifestyleCategories.find(([, slug]) => slug === id)?.[2].join("\n");
  const locations = providerLocations(category.vendorLocations).filter(Boolean);
  const sampleProviders = sample && (!vendors || vendors === defaultVendors) && !locations.length;
  const providers = sampleProviders ? editorial.previewProviders : [...new Set([
    ...vendors.split(/\r?\n/), ...offers.map(({ provider }) => provider || ""), ...locations.map(({ name }) => name),
  ].map((name) => name.trim()).filter(Boolean))];

  const packages = offers.map((offer, index) => ({
    ...offer,
    id: createHash("sha256").update(JSON.stringify([index, offer.name, offer.provider])).digest("hex").slice(0, 16),
    image: offer.image || category.photo,
  }));
  if (Array.isArray(category.managedProviders)) {
    const names = new Set(category.managedProviders.map(({ name }) => name));
    return {
      category, sample, providers: [...names],
      mapLocations: category.managedProviders.map(({ name, location, latitude, longitude }, index) => ({
        id: `vendor-${index}`, name, location, position: mapPoint(`${latitude},${longitude}`),
      })),
      packages: names.size ? packages.filter(({ provider }) => !provider || names.has(provider)) : [],
    };
  }

  const coordinatesByName = new Map(locations.map(({ name, position }) => [name, position]));
  const mapLocations = providers.map((name, index) => ({ id: `vendor-${index}`, name, position: coordinatesByName.get(name) }));
  return { category, packages, providers, sample, mapLocations };
}
