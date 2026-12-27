import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { codePattern, stayRpc, tokenPattern } from "./stay-data";
import { vendorPackageOffer } from "../vip-lifestyle/vendor-packages";
import { loadLifestyleCategory } from "../vip-lifestyle/category-data";

const validCode = (code) => typeof code === "string" && codePattern.test(code);

export const loadStayCampaign = cache(async (code) => validCode(code)
  ? stayRpc("vip_read_stay_page", { referral_code: code }) : null);

export const loadVendorCampaign = cache(async (code) => {
  if (!validCode(code)) return null;
  const vendor = await stayRpc("vip_read_vendor_campaign", { referral_code: code });
  if (!vendor) return null;

  const listing = vendor.category ? await loadLifestyleCategory(vendor.category) : null;
  const photo = vendor.photo_url || listing?.category.photo;
  const offers = (vendor.websitePackages ?? vendor.packages).map(vendorPackageOffer);
  return {
    ...vendor, photo,
    slug: vendor.category || "experience",
    categoryName: listing?.category.name || "VIP Lifestyle",
    description: vendor.description || listing?.category.description,
    packages: offers.map((offer) => ({ ...offer, image: offer.image || photo, provider: vendor.name, managed: true })),
  };
});

export async function stayCampaignForProperty(code, property) {
  const campaign = await loadStayCampaign(code);
  return campaign && (property.propertyId ? campaign.property_id === property.propertyId : campaign.website_id === property.id)
    ? campaign : null;
}

export const referralPath = (code) => `/r/${encodeURIComponent(code.toUpperCase())}`;

export async function campaignVisit(code, type) {
  if (!validCode(code)) return null;
  const cookieStore = await cookies();
  const key = `vip-ref-${code.toLowerCase()}`;
  const previous = cookieStore.get(key)?.value;
  if (tokenPattern.test(previous || "")) return previous;

  const rpc = type === "vendor" ? "vip_open_website_vendor_referral" : "vip_open_stay_referral";
  const entry = await stayRpc(rpc, { referral_code: code });
  if (!tokenPattern.test(entry?.click_token || "")) return null;
  cookieStore.set(key, entry.click_token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/",
    maxAge: (entry.attribution_days || 30) * 86400,
  });
  return entry.click_token;
}
