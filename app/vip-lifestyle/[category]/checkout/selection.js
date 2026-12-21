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
    : await loadLifestyleCategory(slug);
  if (!listing) return null;

  const { category, packages, providers, sample } = listing;
  const offer = packages.find(({ id }) => id === query.package);
  const date = validBookingDate(query.date) && query.date >= baliToday() ? query.date : "";
  const provider = sample ? providers.find((name) => name === query.provider) : offer?.provider;
  const valid = (!vendor || vendor.bookable) && offer && date && (!sample || !providers.length || provider);
  const back = `${vendor ? referralPath(vendor.code) : lifestyleCategoryHref(slug)}#lifestyle-packages`;

  return { vendor, category, offer, date, provider, valid, back, price: linePrice(offer?.rate, 1) };
}
