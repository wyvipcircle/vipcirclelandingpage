import { codePattern } from "../../../../r/stay-data";
import { prepareShopifyTestCheckout, shopifyTestEnabled } from "../../../../shopify/test-checkout";
import { bookingGuest } from "../../../booking-guest";
import { stayPaymentQuote } from "../../../stay-payment-quote";

export async function POST(request, { params }) {
  if (!shopifyTestEnabled()) return Response.json({ error: "Shopify test checkout is disabled." }, { status: 404 });
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Expected a JSON checkout request." }, { status: 415 });
  }

  const submission = await request.json().catch(() => null);
  const { selection, contact, voucher } = submission ?? {};
  const guest = bookingGuest(contact);
  if (!guest || !selection || typeof selection.unitId !== "string" || !Number.isSafeInteger(selection.quoteIdr) ||
      (selection.campaign !== undefined && !codePattern.test(selection.campaign)) ||
      (voucher && (typeof voucher !== "string" || !codePattern.test(voucher)))) {
    return Response.json({ error: "Check your booking, guest details and optional referral code." }, { status: 400 });
  }

  try {
    const { id } = await params;
    const quote = await stayPaymentQuote(id, { ...selection, campaign: voucher || selection.campaign }, { verifyQuote: true });
    if (quote.error) {
      return Response.json({ error: voucher && quote.error.startsWith("This campaign")
        ? "This referral code is unavailable for this villa." : quote.error }, { status: 422 });
    }

    const { property, unit, campaign, checkIn, checkOut, guests, selected, quantities, prices, total } = quote;
    if (prices[0].cents <= 0 || total / 100 > 999999999999) {
      return Response.json({ error: "This stay has no payable IDR price." }, { status: 422 });
    }
    const items = selected.map(({ id, name, packageName, date, requestOnly }, index) => ({
      name, packageName, date, quantity: quantities[id],
      ...(requestOnly ? {} : { amountIdr: prices[index + 1].cents / 100 }),
    }));
    const charges = [
      { title: `${property.name} · ${unit.name}`, price: prices[0] },
      ...items.map((item, index) => ({
        title: item.packageName ? `${item.name} · ${item.packageName} × ${item.quantity}` : item.name,
        price: prices[index + 1],
      })),
    ];
    const lineItems = charges.filter(({ price }) => price.cents > 0).map(({ title, price }) => ({
      title, quantity: 1, requiresShipping: false, taxable: false,
      originalUnitPriceWithCurrency: { currencyCode: "IDR", amount: String(price.cents / 100) },
    }));
    const customAttributes = [
      { key: "Property", value: property.name },
      { key: "Check-in", value: checkIn },
      { key: "Check-out", value: checkOut },
      { key: "Guests", value: String(guests) },
      ...(campaign ? [{ key: "Referral code", value: campaign.code }] : []),
    ];
    const checkoutUrl = await prepareShopifyTestCheckout("vip_prepare_shopify_test_stay_checkout", {
      property_key: property.propertyId ?? campaign?.property_id ?? null,
      property_name: property.name, arrival: checkIn, departure: checkOut, guests,
      unit_name: unit.name, total_idr: total / 100, referral_code: campaign?.code ?? null, items, contact: guest,
    }, lineItems, customAttributes, total);
    return Response.json({ checkoutUrl });
  } catch (error) {
    console.error("VIPCIRCLE Shopify test stay checkout:", error.message);
    return Response.json({ error: "Couldn't open Shopify checkout for this stay. Please try again." }, { status: 502 });
  }
}
