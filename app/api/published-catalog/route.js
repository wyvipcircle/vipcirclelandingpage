import { readSection } from "../../cms/store";
import { visibleListings } from "../../vip-stay/listings";
import { startingStayRate } from "../../vip-stay/pricing";
import { stayTrip } from "../../vip-stay/trip";
import { providerLocations } from "../../vip-lifestyle/provider-locations";

export const dynamic = "force-dynamic";

const origin = "https://vipcircle.ai";
const headers = { "Access-Control-Allow-Origin": "https://admin.vipcircle.ai", "Cache-Control": "no-store" };

function publicUrl(path) {
  if (!path) return null;
  const url = new URL(path, origin);
  return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
}

export async function GET() {
  const [stay, lifestyle] = await Promise.all([readSection("vip-stay"), readSection("vip-lifestyle")]);
  return Response.json({
    properties: visibleListings(stay.cards).map((card) => {
      const trip = stayTrip(card);
      return {
        id: card.id, name: card.name, location: card.location || null, country: card.country || null,
        type: "Villa", photo: publicUrl(card.photo), page: publicUrl("/vip-stay/" + encodeURIComponent(card.id)),
        description: trip.description || null, bedrooms: card.bedrooms, bathrooms: card.bathrooms,
        area: card.area, guests: card.guests, rate: startingStayRate(card), presentationOnly: Boolean(card.presentationOnly),
      };
    }),
    categories: lifestyle.cards.map((card) => ({
      id: card.id, name: card.name, description: card.description, photo: publicUrl(card.photo),
      page: publicUrl("/vip-lifestyle/" + encodeURIComponent(card.id)),
      locations: providerLocations(card.vendorLocations).filter(Boolean),
      packages: card.packages.map(({ name, provider, description, includes, rate, url }) => ({ name, provider, description, includes, rate, url })),
    })),
  }, { headers });
}
