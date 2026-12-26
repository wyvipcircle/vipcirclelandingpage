import { loadVendorCampaign, referralPath } from "../../../r/campaign-data";
import { baliToday } from "../../../r/stay-data";
import { validBookingDate } from "../../../vip-stay/booking-selection";
import { linePrice } from "../../../vip-stay/pricing";
import { lifestyleCategoryHref } from "../../categories";
import { loadLifestyleCategory } from "../../category-data";

export async function loadCheckoutSelection(slug, query) {
  const vendor = query.campaign === undefined ? null : await loadVendorCampaign(query.campaign);
  if (query.campaign !== undefined && (!vendor || vendor.slug !== slug)) return null;
  const listing = vendor ? { category: { name: vendor.name }, packages: vendor.packages, providers: [vendor.name] }
    : await loadLifestyleCategory(slug, { vendorCheckout: true });
  if (!listing) return null;

  const { category, packages, providers, sample, legacyPackages, legacySample } = listing;
  const currentOffer = packages.find(({ id }) => id === query.package);
  const offer = currentOffer ?? legacyPackages?.find(({ id }) => id === query.package);
  const usesProviderChoice = currentOffer ? sample : legacySample;
  const date = validBookingDate(query.date) && query.date >= baliToday() ? query.date : "";
  const provider = usesProviderChoice ? providers.find((name) => name === query.provider) : offer?.provider;
  const valid = (!vendor || vendor.bookable) && offer && date && (!usesProviderChoice || !providers.length || provider);
  const back = `${vendor ? referralPath(vendor.code) : lifestyleCategoryHref(slug)}#lifestyle-packages`;

  const matchingBrands = category.managedProviders?.filter((brand) => brand.name === provider) ?? [];
  const vendorId = vendor?.vendor_id ?? offer?.vendorId ?? (matchingBrands.length === 1 ? matchingBrands[0].vendorId : null);
  const brand = category.managedProviders?.find((item) => item.vendorId === vendorId);
  const depositPercent = vendor?.deposit_percent ?? brand?.depositPercent;
  return { vendor, vendorId, depositPercent, category, offer, date, provider, valid, back, price: linePrice(offer?.rate, 1) };
}
