import { bookingRpc } from "../../../../vip-stay/booking-rpc";
import { linePrice } from "../../../../vip-stay/pricing";
import { driverExtra } from "../../../../vip-stay/stay-extras";
import { MAX_ADD_ON_QUANTITY } from "../../../../vip-stay/trip";
import { loadCheckoutSelection } from "../selection";
import { checkoutAttribute, createShopifyTestCheckout, ensurePaidWebhook, shopifyTestEnabled } from "../shopify-test";

export async function POST(request, { params }) {
  if (!shopifyTestEnabled()) return Response.json({ error: "Shopify test checkout is disabled." }, { status: 404 });
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Expected a JSON checkout request." }, { status: 415 });
  }

  const selection = await request.json().catch(() => null);
  if (!selection || typeof selection.packageId !== "string" || typeof selection.date !== "string"
    || (selection.campaign !== undefined && typeof selection.campaign !== "string")
    || (selection.provider !== undefined && typeof selection.provider !== "string")
    || !Number.isInteger(selection.driverDays) || selection.driverDays < 0 || selection.driverDays > MAX_ADD_ON_QUANTITY) {
    return Response.json({ error: "Choose a package and a valid date to continue." }, { status: 400 });
  }

  const { category: slug } = await params;
  const selectionResult = await loadCheckoutSelection(slug, { ...selection, package: selection.packageId });
  const { valid, offer, provider, category, vendor, date, price } = selectionResult ?? {};
  if (!valid || offer.url || price?.currency !== "IDR" || price.cents <= 0 || price.cents % 100 !== 0) {
    return Response.json({ error: "This package is unavailable for Shopify test checkout." }, { status: 422 });
  }

  const lineItems = [{
    title: offer.name,
    quantity: 1,
    requiresShipping: false,
    taxable: false,
    originalUnitPriceWithCurrency: { currencyCode: "IDR", amount: String(price.cents / 100) },
  }];
  const driverRate = linePrice(driverExtra.rate, 1);
  if (selection.driverDays) {
    lineItems.push({
      title: driverExtra.name,
      quantity: selection.driverDays,
      requiresShipping: false,
      taxable: false,
      originalUnitPriceWithCurrency: { currencyCode: "IDR", amount: String(driverRate.cents / 100) },
    });
  }

  const experienceProvider = provider || category.name;
  const items = [{
    name: offer.name, provider: experienceProvider, category: vendor?.categoryName || category.name,
    packageId: String(offer.id), date, quantity: 1, amountIdr: price.cents / 100,
  }];
  if (selection.driverDays) {
    items.push({
      name: driverExtra.name, category: "Trip extras", date, quantity: selection.driverDays,
      amountIdr: driverRate.cents * selection.driverDays / 100,
    });
  }
  if (selection.esimRequested === true) {
    items.push({ name: "Bali Travel eSIM", category: "Trip extras", date, quantity: 1, packageName: "On request" });
  }

  const customAttributes = [
    { key: "Experience date", value: date },
    { key: "Provider", value: experienceProvider },
    { key: "VIPCIRCLE package", value: String(offer.id) },
    ...(vendor ? [{ key: "Referral code", value: vendor.code }] : []),
    ...(selection.esimRequested === true ? [{ key: "eSIM", value: "Requested separately" }] : []),
  ];

  try {
    await ensurePaidWebhook();
    const total = price.cents + driverRate.cents * selection.driverDays;
    const checkoutId = await bookingRpc("vip_prepare_shopify_test_checkout", {
      experience_date: date, total_idr: total / 100, referral_code: vendor?.code ?? null, items,
    });
    if (typeof checkoutId !== "string") throw new Error("VIPCIRCLE checkout could not be saved.");
    customAttributes.push({ key: checkoutAttribute, value: checkoutId });
    const checkoutUrl = await createShopifyTestCheckout(lineItems, customAttributes, total);
    return Response.json({ checkoutUrl });
  } catch (error) {
    console.error("VIPCIRCLE Shopify test checkout:", error.message);
    return Response.json({ error: "Couldn't open Shopify checkout. Check the test store configuration and try again." }, { status: 502 });
  }
}
