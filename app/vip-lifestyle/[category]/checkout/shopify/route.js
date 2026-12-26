import { linePrice } from "../../../../vip-stay/pricing";
import { driverExtra } from "../../../../vip-stay/stay-extras";
import { MAX_ADD_ON_QUANTITY } from "../../../../vip-stay/trip";
import { loadCheckoutSelection } from "../selection";
import { bookingGuest } from "../../../../vip-stay/booking-guest";
import { depositPrice, LIFESTYLE_DEPOSIT_PERCENT } from "../../../../shopify/deposit";
import { prepareShopifyTestCheckout, shopifyTestEnabled } from "../../../../shopify/test-checkout";

export async function POST(request, { params }) {
  if (!shopifyTestEnabled()) return Response.json({ error: "Shopify test checkout is disabled." }, { status: 404 });
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Expected a JSON checkout request." }, { status: 415 });
  }

  const selection = await request.json().catch(() => null);
  const guest = bookingGuest(selection?.contact);
  if (!guest || !selection || typeof selection.packageId !== "string" || typeof selection.date !== "string"
    || (selection.campaign !== undefined && typeof selection.campaign !== "string")
    || (selection.provider !== undefined && typeof selection.provider !== "string")
    || !Number.isInteger(selection.driverDays) || selection.driverDays < 0 || selection.driverDays > MAX_ADD_ON_QUANTITY) {
    return Response.json({ error: "Choose a package and a valid date to continue." }, { status: 400 });
  }

  const { category: slug } = await params;
  const selectionResult = await loadCheckoutSelection(slug, { ...selection, package: selection.packageId });
  const { valid, offer, provider, category, vendor, vendorId, date, price } = selectionResult ?? {};
  if (!valid || !vendorId || offer.url || price?.currency !== "IDR" || price.cents <= 0 || price.cents % 100 !== 0) {
    return Response.json({ error: "This package is unavailable for Shopify test checkout." }, { status: 422 });
  }

  const driverRate = linePrice(driverExtra.rate, 1);
  const split = depositPrice(price.cents + driverRate.cents * selection.driverDays, LIFESTYLE_DEPOSIT_PERCENT);
  if (!split || split.deposit !== selection.depositIdr || split.total !== selection.quoteIdr) {
    return Response.json({ error: "Pricing changed. Refresh the booking summary." }, { status: 422 });
  }
  const lineItems = [{
    title: `VIPCIRCLE deposit · ${offer.name}`, quantity: 1, requiresShipping: false, taxable: false,
    originalUnitPriceWithCurrency: { currencyCode: "IDR", amount: String(split.deposit) },
  }];

  const experienceProvider = provider || category.name;
  const items = [{
    name: offer.name, provider: experienceProvider, category: vendor?.categoryName || category.name,
    packageId: String(offer.id), date, quantity: 1, amountIdr: price.cents / 100,
    depositIdr: depositPrice(price.cents, LIFESTYLE_DEPOSIT_PERCENT).deposit,
    ...(offer.sampleOffer || vendor?.samplePricing ? { sampleOffer: true } : {}),
  }];
  if (selection.driverDays) {
    items.push({
      name: driverExtra.name, category: "Trip extras", date, quantity: selection.driverDays,
      amountIdr: driverRate.cents * selection.driverDays / 100,
      depositIdr: split.deposit - items[0].depositIdr,
    });
  }
  if (selection.esimRequested === true) {
    items.push({ name: "Bali Travel eSIM", category: "Trip extras", date, quantity: 1, packageName: "On request" });
  }

  const customAttributes = [
    { key: "Experience date", value: date },
    { key: "Provider", value: experienceProvider },
    { key: "VIPCIRCLE package", value: String(offer.id) },
    { key: "Balance payable to your providers (IDR)", value: String(split.balance) },
    ...(vendor ? [{ key: "Referral code", value: vendor.code }] : []),
    ...(selection.esimRequested === true ? [{ key: "eSIM", value: "Requested separately" }] : []),
  ];

  try {
    const checkoutUrl = await prepareShopifyTestCheckout("vip_prepare_shopify_test_deposit_experience", {
      experience_date: date, total_idr: split.total, deposit_idr: split.deposit, referral_code: vendor?.code ?? null,
      vendor_key: vendorId ?? null, provider_name: provider ?? null, category_slug: slug, items, contact: guest,
    }, lineItems, customAttributes, split.deposit * 100);
    return Response.json({ checkoutUrl });
  } catch (error) {
    console.error("VIPCIRCLE Shopify test checkout:", error.message);
    return Response.json({ error: "Couldn't open Shopify checkout. Check the test store configuration and try again." }, { status: 502 });
  }
}
