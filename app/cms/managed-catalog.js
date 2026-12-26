import { cache } from "react";
import { visibleListings } from "../vip-stay/listings";

function catalogConnection() {
  const base = process.env.VIP_BOOKINGS_SUPABASE_URL;
  const key = process.env.VIP_BOOKINGS_SUPABASE_SECRET_KEY;
  if (!base || !key) return null;

  const headers = { apikey: key, "Content-Type": "application/json" };
  if (!key.startsWith("sb_secret_")) headers.Authorization = "Bearer " + key;
  return {
    base,
    post: (path, body) => fetch(new URL(path, base), {
      method: "POST", headers, body: JSON.stringify(body), cache: "no-store", signal: AbortSignal.timeout(5000),
    }),
  };
}

export const loadManagedCatalog = cache(async () => {
  const connection = catalogConnection();
  if (!connection) return null;
  try {
    const response = await connection.post("/rest/v1/rpc/vip_public_managed_catalog", {});
    if (response.ok) return await response.json();
    if (response.status !== 404) console.error("VIPCIRCLE managed catalog returned", response.status);
  } catch (error) {
    console.error("VIPCIRCLE could not load the managed catalog", error.name);
  }
  return null;
});

export async function loadVendorDemoPins() {
  const connection = catalogConnection();
  if (!connection) return {};
  try {
    const response = await connection.post("/rest/v1/rpc/vip_stay_vendor_demo_pins", {});
    if (response.ok) return await response.json();
  } catch (error) {
    console.error("VIPCIRCLE could not load the vendor demo pins", error.name);
  }
  return {};
}

function mergePublishedCards(defaults, managed, merge) {
  if (!managed) return defaults;
  const seedIds = new Set(defaults.map(({ id }) => id));
  return [
    ...defaults.flatMap((card) => Object.hasOwn(managed, card.id)
      ? managed[card.id] ? [merge(card, managed[card.id])] : []
      : [card]),
    ...Object.entries(managed).flatMap(([id, listing]) =>
      listing && !seedIds.has(id) ? [merge({ id }, listing)] : []),
  ];
}

export function applyManagedStays(cards, properties) {
  return mergePublishedCards(visibleListings(cards), properties, (card, listing) => ({
    ...card,
    propertyId: listing.propertyId,
    name: listing.name,
    type: listing.type || card.type || "Villa",
    country: listing.country || card.country,
    location: listing.location,
    photo: listing.photo || "",
    bedrooms: String(listing.bedrooms ?? ""),
    bathrooms: String(listing.bathrooms ?? ""),
    area: String(listing.area ?? ""),
    guests: String(listing.guests ?? ""),
    rate: listing.rate || "",
    rateSource: listing.rateSource || "manual",
    depositPercent: listing.depositPercent ?? null,
    trip: {
      ...card.trip,
      description: listing.description || "",
      coordinates: listing.coordinates || "",
      approximate: listing.approximate,
      gallery: listing.gallery.map((photo) => ({ photo })),
      amenities: listing.facilities ?? listing.amenities.map((name) => ({ name })),
    },
  }));
}

export async function applyManagedCreators(cards, creators) {
  if (!creators) return cards;
  const paths = [...new Set(Object.values(creators).flatMap((creator) =>
    creator?.photoPath ? [creator.photoPath] : []))];
  const photos = new Map();
  const connection = catalogConnection();
  if (paths.length && connection) {
    try {
      const signed = await connection.post("/storage/v1/object/sign/vip-creator-photos", { paths, expiresIn: 3600 });
      if (signed.ok) {
        for (const { path, signedURL } of await signed.json()) {
          if (signedURL?.startsWith("/object/sign/vip-creator-photos/")) {
            photos.set(path, new URL("/storage/v1" + signedURL, connection.base).href);
          }
        }
      }
    } catch (error) {
      console.error("VIPCIRCLE could not sign creator photos", error.name);
    }
  }
  return mergePublishedCards(cards, creators, (card, creator) => {
    const { photoPath, ...profile } = creator;
    return { ...card, ...profile, photo: photos.get(photoPath) || profile.photo, managed: true };
  });
}
