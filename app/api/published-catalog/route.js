import { readSection } from "../../cms/store";
import { creatorPlatforms } from "../../creator-socials";
import { lifestyleCategoryData } from "../../vip-lifestyle/category-data";
import { visibleListings } from "../../vip-stay/listings";
import { startingStayRate } from "../../vip-stay/pricing";
import { propertyPreview } from "../../vip-stay/property-preview";
import { stayTrip } from "../../vip-stay/trip";

export const dynamic = "force-dynamic";

const origin = "https://vipcircle.ai";
const headers = { "Access-Control-Allow-Origin": "https://admin.vipcircle.ai", "Cache-Control": "no-store" };

function publicUrl(path) {
  if (!path || !URL.canParse(path, origin)) return null;
  const url = new URL(path, origin);
  return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
}

export async function GET() {
  const [stay, lifestyle, community] = await Promise.all([
    readSection("vip-stay"), readSection("vip-lifestyle"), readSection("vip-community"),
  ]);
  return Response.json({
    properties: visibleListings(stay.cards).map((card) => {
      const trip = stayTrip(card);
      const preview = propertyPreview(card);
      return {
        id: card.id, name: card.name, location: card.location || null, country: card.country || null,
        type: "Villa", photo: publicUrl(card.photo), page: publicUrl("/vip-stay/" + encodeURIComponent(card.id)),
        description: trip.description || null, bedrooms: card.bedrooms, bathrooms: card.bathrooms,
        area: card.area, guests: card.guests, rate: startingStayRate(card),
        coordinates: trip.coordinates || null, approximate: Boolean(trip.approximate),
        gallery: [...new Set([...(preview?.gallery ?? []), ...trip.gallery].map((item) => publicUrl(item?.photo))
          .filter((photo) => photo && photo !== publicUrl(card.photo)))].slice(0, 12),
        amenities: [...new Set([...trip.amenities, ...(preview?.amenities ?? [])]
          .map((item) => item?.name).filter(Boolean))].slice(0, 24),
        presentationOnly: Boolean(card.presentationOnly),
      };
    }),
    categories: lifestyle.cards.map((card) => {
      const { providers, packages, mapPoints } = lifestyleCategoryData(card);
      return {
        id: card.id, name: card.name, description: card.description, photo: publicUrl(card.photo),
        page: publicUrl("/vip-lifestyle/" + encodeURIComponent(card.id)),
        providers: providers.map((name) => {
          const point = mapPoints.find((point) => point.name === name && !point.illustrative);
          return { name, latitude: point?.position[0], longitude: point?.position[1] };
        }),
        locations: mapPoints.filter((point) => !point.illustrative),
        packages,
      };
    }),
    creators: community.cards.map((card) => {
      const socials = Object.fromEntries(creatorPlatforms.flatMap(({ key, origin, prefix }) =>
        card[key] ? [[key === "instagramHandle" ? "instagram_url" : "youtube_url",
          origin + prefix + encodeURIComponent(card[key])]] : []));
      return { id: card.id, name: card.name, photo: publicUrl(card.photo),
        handle: card.instagramHandle || card.youtubeHandle || card.id, ...socials };
    }),
  }, { headers });
}
