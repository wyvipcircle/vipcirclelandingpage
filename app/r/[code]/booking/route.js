import { campaignVisit } from "../../campaign-data";
import { baliToday, codePattern, httpsUrl, stayRpc, tokenPattern } from "../../stay-data";

const dateFormat = /^\d{4}-\d{2}-\d{2}$/;
function isDate(value) {
  if (!dateFormat.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

const responseHeaders = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };
const fail = (error, status) => Response.json({ error }, { status, headers: responseHeaders });

export async function POST(request, { params }) {
  const { code } = await params;
  if (!codePattern.test(code)) return fail("This stay link is unavailable.", 404);
  if (request.headers.get("sec-fetch-site") === "cross-site") return fail("Open the stay page to continue.", 403);
  let details;
  try { details = await request.json(); } catch { return fail("Check the booking details.", 400); }
  if (!details || !["visit", "book"].includes(details.action)) return fail("Check the booking details.", 400);
  const token = typeof details.token === "string" && tokenPattern.test(details.token) ? details.token : null;
  try {
    if (details.action === "visit") {
      if (details.type === "stay" || details.type === "vendor") {
        const click = await campaignVisit(code, details.type);
        return Response.json({ tracked: Boolean(click) }, { headers: responseHeaders });
      }
      const entry = await stayRpc("vip_open_stay_referral", { referral_code: code });
      return Response.json({ token: entry?.click_token || null }, { headers: responseHeaders });
    }

    // The live property engine remains responsible for availability, price and booking confirmation.
    const entry = await stayRpc("vip_stay_booking_handoff", { referral_code: code, click_token: token });
    const destination = httpsUrl(entry?.destination_url);
    if (!destination) return fail("Booking is unavailable from this link. Please try again later.", 409);
    const url = new URL(destination);
    if (entry.checkin_param) {
      const { checkIn, checkOut, guests } = details;
      if (!isDate(checkIn) || !isDate(checkOut) || checkIn < baliToday() || checkOut <= checkIn
        || !Number.isInteger(guests) || guests < 1 || guests > (entry.max_guests || 100)) {
        return fail("Choose a valid check-in, a later check-out, and the number of guests.", 400);
      }
      url.searchParams.set(entry.checkin_param, checkIn);
      url.searchParams.set(entry.checkout_param, checkOut);
      url.searchParams.set(entry.guests_param, String(guests));
    }
    url.searchParams.set("vip_ref", entry.code);
    url.searchParams.set("vip_click", entry.click_token);
    url.searchParams.set("vip_property", entry.property_id);
    return Response.json({ destination: url.href }, { headers: responseHeaders });
  } catch {
    return fail("The booking service could not be reached. Please try again.", 503);
  }
}
