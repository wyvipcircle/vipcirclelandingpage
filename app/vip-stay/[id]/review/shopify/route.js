import { codePattern } from "../../../../r/stay-data";
import { stayDepositPrice } from "../../../../shopify/deposit";
import { prepareShopifyTestCheckout, shopifyTestDepositPercent, shopifyTestEnabled } from "../../../../shopify/test-checkout";
import { bookingGuest } from "../../../booking-guest";
import { stayPaymentQuote } from "../../../stay-payment-quote";

export async function POST(request, { params }) {
  if (!shopifyTestEnabled()) return Response.json({ error: "Shopify test checkout is disabled." }, { status: 404 });
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Expected a JSON checkout request." }, { status: 415 });
  }

  const submission = await request.json().catch(() => null);
  const { selection, contact, voucher, depositIdr } = submission ?? {};
  const guest = bookingGuest(contact);
  if (!guest || !selection || typeof selection.unitId !== "string" || !Number.isSafeInteger(selection.quoteIdr) ||
      (selection.campaign !== undefined && !codePattern.test(selection.campaign)) ||
      (voucher && (typeof voucher !== "string" || !codePattern.test(voucher)))) {
    return Response.json({ error: "Check your booking, guest details and optional referral code." }, { status: 400 });
  }

  try {
    const { id } = await params;
    const quote = await stayPaymentQuote(id, { ...selection, campaign: voucher || selection.campaign },
      { verifyQuote: true, allowSampleOffers: true });
    if (quote.error) {
      return Response.json({ error: voucher && quote.error.startsWith("This campaign")
        ? "This referral code is unavailable for this villa." : quote.error }, { status: 422 });
    }

    const { property, unit, campaign, checkIn, checkOut, guests, selected, quantities, prices } = quote;
    const defaultPercent = shopifyTestDepositPercent();
    const split = stayDepositPrice(prices, selected, property.depositPercent ?? defaultPercent, defaultPercent);
    if (!split || prices[0].cents <= 0 || split.total > 999999999999) {
      return Response.json({ error: "This stay has no payable IDR price." }, { status: 422 });
    }
    if (split.deposit !== depositIdr) return Response.json({ error: "The deposit changed. Refresh the booking summary." }, { status: 422 });
    const items = selected.map(({ id, name, packageName, date, requestOnly, provider, category, sampleOffer, vendorId }, index) => ({
      name, packageName, date, quantity: quantities[id], categorySlug: category,
      ...(provider ? { provider } : {}),
      ...(sampleOffer ? { sampleOffer: true } : {}),
      ...(vendorId ? { vendorId } : {}),
      ...(requestOnly ? {} : { amountIdr: split.addOnDeposits[index].total, depositIdr: split.addOnDeposits[index].deposit }),
    }));
    const lineItems = [{
      title: `VIPCIRCLE deposit · ${property.name}`, quantity: 1, requiresShipping: false, taxable: false,
      originalUnitPriceWithCurrency: { currencyCode: "IDR", amount: String(split.deposit) },
    }];
    const customAttributes = [
      { key: "Property", value: property.name },
      { key: "Check-in", value: checkIn },
      { key: "Check-out", value: checkOut },
      { key: "Guests", value: String(guests) },
      { key: "Balance payable to your providers (IDR)", value: String(split.balance) },
      { key: "Villa payment due", value: "Pay the villa directly at check-in." },
      ...(campaign ? [{ key: "Referral code", value: campaign.code }] : []),
    ];
    const checkoutUrl = await prepareShopifyTestCheckout("vip_prepare_shopify_test_split_stay", {
      property_key: property.propertyId ?? campaign?.property_id ?? null,
      property_name: property.name, arrival: checkIn, departure: checkOut, guests,
      unit_name: unit.name, total_idr: split.total, deposit_idr: split.deposit, stay_idr: split.accommodation.total, stay_deposit_idr: split.accommodation.deposit,
      referral_code: campaign?.code ?? null, items, contact: guest,
    }, lineItems, customAttributes, split.deposit * 100);
    return Response.json({ checkoutUrl });
  } catch (error) {
    console.error("VIPCIRCLE Shopify test stay checkout:", error.message);
    return Response.json({ error: "Couldn't open Shopify checkout for this stay. Please try again." }, { status: 502 });
  }
}
