import { getContent } from "../../cms/store";
import { stayCampaignForProperty } from "../../r/campaign-data";
import { baliToday } from "../../r/stay-data";
import { bookingDate, validBookingDate } from "../../vip-stay/booking-selection";
import { stayExchangeRates } from "../../vip-stay/exchange-rates";
import { pmsStayPrice } from "../../vip-stay/pms-pricing";

const headers = { "Cache-Control": "no-store" };

export async function GET(request) {
  const query = new URL(request.url).searchParams;
  const id = query.get("property");
  const checkIn = query.get("checkIn");
  const checkOut = query.get("checkOut");
  const guests = Number(query.get("guests"));
  if (!id || id.length > 150 || !validBookingDate(checkIn) || !validBookingDate(checkOut) ||
      checkIn < baliToday() || checkOut <= checkIn || bookingDate(checkOut) - bookingDate(checkIn) > 90 * 86_400_000 ||
      !Number.isInteger(guests) || guests < 1 || guests > 100) {
    return Response.json(null, { status: 400, headers });
  }

  const { showcaseCards } = await getContent("vip-stay");
  const stay = showcaseCards.find((item) => item.id === id && item.rateSource === "pms");
  if (!stay) return Response.json(null, { status: 404, headers });

  const code = query.get("campaign");
  if (code !== null) {
    try {
      const campaign = await stayCampaignForProperty(code, stay);
      if (!campaign?.bookable) return Response.json(null, { status: 404, headers });
    } catch {
      return Response.json(null, { status: 503, headers });
    }
  }

  const quote = await pmsStayPrice(stay, { checkIn, checkOut, guests });
  if (!quote) return Response.json(null, { status: 422, headers });
  const price = { currency: quote.currency, cents: quote.cents };
  const exchangeRates = await stayExchangeRates([`${price.currency} 1`]);
  return Response.json({ price, exchangeRates }, { headers });
}
