import { money } from "../vip-stay/pricing";

export function vendorPackageOffer(item) {
  const { preview } = item;
  return {
    id: item.id,
    name: item.name,
    includes: item.includes,
    rate: money({ currency: item.currency || "IDR", cents: Math.round(Number(item.price) * 100) }),
    description: preview?.description,
    image: preview?.image,
    sampleOffer: Boolean(preview),
    legacyId: preview?.legacyId,
    stayLegacyId: preview?.stayLegacyId,
  };
}
