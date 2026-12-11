import { cache } from "react";
import { visibleListings } from "../vip-stay/listings";

export const loadManagedCatalog = cache(async () => {
  const base = process.env.VIP_BOOKINGS_SUPABASE_URL;
  const key = process.env.VIP_BOOKINGS_SUPABASE_SECRET_KEY;
  if (!base || !key) return null;

  const headers = { apikey: key, "Content-Type": "application/json" };
  if (!key.startsWith("sb_secret_")) headers.Authorization = "Bearer " + key;
  try {
    const response = await fetch(new URL("/rest/v1/rpc/vip_public_managed_catalog", base), {
      method: "POST", headers, body: "{}", cache: "no-store", signal: AbortSignal.timeout(5000),
    });
    if (response.ok) return await response.json();
    if (response.status !== 404) console.error("VIPCIRCLE managed catalog returned", response.status);
  } catch (error) {
    console.error("VIPCIRCLE could not load the managed catalog", error.name);
  }
  return null;
});

export function applyManagedStays(cards, properties) {
  return visibleListings(cards).map((card) => {
    const listing = properties?.[card.id];
    if (!listing) return card;

    return {
      ...card,
      name: listing.name,
      location: listing.location,
      photo: listing.photo || "",
      bedrooms: String(listing.bedrooms ?? ""),
      bathrooms: String(listing.bathrooms ?? ""),
      area: String(listing.area ?? ""),
      guests: String(listing.guests ?? ""),
      rate: listing.rate || "",
      trip: {
        ...card.trip,
        description: listing.description || "",
        coordinates: listing.coordinates || "",
        approximate: listing.approximate,
        gallery: listing.gallery.map((photo) => ({ photo })),
        amenities: listing.amenities.map((name) => ({ name })),
      },
    };
  });
}
