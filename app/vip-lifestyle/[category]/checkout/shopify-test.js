const shop = "vipcircle-test.myshopify.com";
const adminOrigin = `https://${shop}`;
const apiVersion = "2026-10";
let access;

export function shopifyTestEnabled() {
  return process.env.SHOPIFY_TEST_CHECKOUT_ENABLED === "true"
    && Boolean(process.env.SHOPIFY_CLIENT_ID && process.env.SHOPIFY_CLIENT_SECRET);
}

async function accessToken() {
  if (access && access.expiry > Date.now()) return access.token;

  const response = await fetch(`${adminOrigin}/admin/oauth/access_token`, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.SHOPIFY_CLIENT_ID,
      client_secret: process.env.SHOPIFY_CLIENT_SECRET,
    }),
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Shopify authorization failed (${response.status}).`);

  const { access_token: token, scope, expires_in: seconds } = await response.json();
  if (!token || !scope?.split(",").includes("write_draft_orders")) {
    throw new Error("Shopify app needs the write_draft_orders scope.");
  }
  access = { token, expiry: Date.now() + (seconds - 60) * 1000 };
  return token;
}

export async function createShopifyTestCheckout(lineItems, customAttributes, total) {
  const response = await fetch(`${adminOrigin}/admin/api/${apiVersion}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": await accessToken() },
    body: JSON.stringify({
      query: `mutation CreateVipCircleCheckout($input: DraftOrderInput!) {
        draftOrderCreate(input: $input) {
          draftOrder {
            invoiceUrl
            totalPriceSet { presentmentMoney { amount currencyCode } }
          }
          userErrors { field }
        }
      }`,
      variables: { input: {
        tags: ["VIPCIRCLE", "vipcircle-checkout-test"],
        presentmentCurrencyCode: "IDR",
        allowDiscountCodesInCheckout: false,
        lineItems,
        customAttributes,
      } },
    }),
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (response.status === 401) access = undefined;
  if (!response.ok) throw new Error(`Shopify draft order failed (${response.status}).`);

  const { data } = await response.json();
  const result = data?.draftOrderCreate;
  const draft = result?.draftOrder;
  if (!draft?.invoiceUrl || result.userErrors?.length) throw new Error("Shopify rejected the draft order.");

  const amount = draft.totalPriceSet?.presentmentMoney;
  if (amount?.currencyCode !== "IDR" || Math.round(Number(amount.amount) * 100) !== total) {
    throw new Error("Shopify checkout amount does not match the VIPCIRCLE total.");
  }
  const url = new URL(draft.invoiceUrl);
  if (url.origin !== adminOrigin || url.username || url.password) throw new Error("Unexpected Shopify checkout URL.");
  return url.href;
}
