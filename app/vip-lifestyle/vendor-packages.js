import { money } from "../vip-stay/pricing";

function photoUrl(path) {
  if (!path || path.startsWith("/")) return path;
  const base = process.env.VIP_BOOKINGS_SUPABASE_URL?.replace(/\/$/, "");
  return base ? `${base}/storage/v1/object/public/vip-package-photos/${path}` : undefined;
}

export function vendorPackageOffer(item) {
  const { preview } = item;
  return {
    id: item.id,
    name: item.name,
    includes: item.includes,
    rate: money({ currency: item.currency || "IDR", cents: Math.round(Number(item.price) * 100) }),
    optionDetails: [item.duration_minutes && `${item.duration_minutes} min`, item.service_level].filter(Boolean).join(" · "),
    description: Object.hasOwn(item,"description") ? item.description : preview?.description,
    image: photoUrl(Object.hasOwn(item,"thumbnail") ? item.thumbnail : preview?.image) || photoUrl(item.gallery?.[0]),
    gallery: (item.gallery ?? []).map(photoUrl).filter(Boolean),
    sampleOffer: Boolean(preview),
    legacyId: preview?.legacyId,
    stayLegacyId: preview?.stayLegacyId,
  };
}
