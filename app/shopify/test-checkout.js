import "server-only";

import { lifecycleTopics, sandboxLifecycle } from "./order-lifecycle";
import { bookingRpc } from "../vip-stay/booking-rpc";

export const shopifyTestShop = "vipcircle-test.myshopify.com";
const adminOrigin = `https://${shopifyTestShop}`;
const apiVersion = "2026-10";
let access;
let paidWebhook;

function shopifyUserErrors(errors) {
  return errors?.map(({ field, message }) =>
    [field?.join("."), message?.replace(/[\r\n]/g, " ").slice(0, 300)].filter(Boolean).join(": ")
  ).filter(Boolean).join("; ");
}

export const checkoutAttribute = "VIPCIRCLE checkout ID";
export const testOrderTag = "vipcircle-checkout-test";
const webhookUrl = "https://vipcircle.ai/api/shopify/orders-paid";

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
  const scopes = scope?.split(",").map((value) => value.trim());
  if (!token || !scopes?.includes("write_draft_orders") || !scopes.includes("read_orders")) {
    throw new Error("Shopify app needs write_draft_orders and read_orders.");
  }
  access = { token, expiry: Date.now() + (seconds - 60) * 1000 };
  return token;
}

async function shopifyAdmin(query, variables) {
  const response = await fetch(`${adminOrigin}/admin/api/${apiVersion}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": await accessToken() },
    body: JSON.stringify({ query, variables }),
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (response.status === 401) access = undefined;
  if (!response.ok) throw new Error(`Shopify API request failed (${response.status}).`);

  const { data, errors } = await response.json();
  if (!data || errors?.length) throw new Error("Shopify rejected the API request.");
  return data;
}

async function subscribeToLifecycle() {
  const missing = [];
  const topics = Object.values(lifecycleTopics);
  const {webhookSubscriptions} = await shopifyAdmin(`query LifecycleWebhooks($topics:[WebhookSubscriptionTopic!]!) {
    webhookSubscriptions(first: 100, topics: $topics) { nodes { topic uri } }
  }`, {topics});
  for (const topic of topics) {
    if (!webhookSubscriptions.nodes.some(node => node.topic === topic && node.uri === webhookUrl)) missing.push(topic);
  }
  for (const topic of missing) {
    const {webhookSubscriptionCreate} = await shopifyAdmin(`mutation RegisterLifecycleWebhook($topic:WebhookSubscriptionTopic!, $input:WebhookSubscriptionInput!) {
      webhookSubscriptionCreate(topic:$topic, webhookSubscription:$input) {
        webhookSubscription { id }
        userErrors { field message }
      }
    }`, {topic,input:{uri:webhookUrl,format:"JSON",
      includeFields: topic.startsWith("ORDERS_") ? ["admin_graphql_api_id","test","tags"] : ["order_id"]}});
    if (!webhookSubscriptionCreate?.webhookSubscription?.id) {
      throw new Error("Shopify lifecycle subscription failed: " + (shopifyUserErrors(webhookSubscriptionCreate?.userErrors) || topic));
    }
  }
}

export async function readSandboxLifecycle(id) {
  const {order} = await shopifyAdmin(`query VipCircleLifecycle($id:ID!) {
    order(id:$id) {
      id test tags updatedAt cancelledAt customAttributes { key value }
      transactions(first:250) { id kind status amountSet { presentmentMoney { amount currencyCode } } }
    }
  }`, {id});
  return sandboxLifecycle(order, testOrderTag, checkoutAttribute);
}

let lifecycleWebhooks;
function ensureLifecycleWebhooks() {
  lifecycleWebhooks ??= subscribeToLifecycle().catch((error) => {
    lifecycleWebhooks = undefined;
    console.error("VIPCIRCLE Shopify lifecycle:", error.message);
  });
  return lifecycleWebhooks;
}

async function subscribeToPaidOrders() {
  const { webhookSubscriptions } = await shopifyAdmin(`query PaidWebhook {
    webhookSubscriptions(first: 100, topics: [ORDERS_PAID]) { nodes { uri } }
  }`);
  if (webhookSubscriptions.nodes.some(({ uri }) => uri === webhookUrl)) return;

  const { webhookSubscriptionCreate } = await shopifyAdmin(`mutation RegisterPaidWebhook($input: WebhookSubscriptionInput!) {
    webhookSubscriptionCreate(topic: ORDERS_PAID, webhookSubscription: $input) {
      webhookSubscription { id }
      userErrors { field message }
    }
  }`, { input: {
    uri: webhookUrl,
    format: "JSON",
    includeFields: ["admin_graphql_api_id", "test", "financial_status", "cancelled_at", "currency",
      "current_total_price", "note_attributes", "tags", "updated_at"],
  } });
  if (!webhookSubscriptionCreate?.webhookSubscription?.id) {
    const details = shopifyUserErrors(webhookSubscriptionCreate?.userErrors);
    throw new Error(details ? `Shopify could not subscribe to paid orders: ${details}` : "Shopify did not return a paid-orders webhook ID.");
  }
}

export function ensurePaidWebhook() {
  paidWebhook ??= subscribeToPaidOrders().catch((error) => {
    paidWebhook = undefined;
    throw error;
  });
  return paidWebhook;
}

export async function createShopifyTestCheckout(lineItems, customAttributes, total) {
  const data = await shopifyAdmin(`mutation CreateVipCircleCheckout($input: DraftOrderInput!) {
    draftOrderCreate(input: $input) {
      draftOrder {
        invoiceUrl
        totalPriceSet { presentmentMoney { amount currencyCode } }
      }
      userErrors { field message }
    }
  }`, { input: {
    tags: ["VIPCIRCLE", testOrderTag],
    presentmentCurrencyCode: "IDR",
    allowDiscountCodesInCheckout: false,
    lineItems,
    customAttributes,
  } });
  const result = data?.draftOrderCreate;
  if (result?.userErrors?.length) {
    const details = shopifyUserErrors(result.userErrors);
    throw new Error(details ? `Shopify rejected the draft order: ${details}` : "Shopify rejected the draft order.");
  }

  const draft = result?.draftOrder;
  if (!draft?.invoiceUrl) throw new Error("Shopify did not return a draft order checkout URL.");

  const amount = draft.totalPriceSet?.presentmentMoney;
  if (amount?.currencyCode !== "IDR" || Math.round(Number(amount.amount) * 100) !== total) {
    throw new Error("Shopify checkout amount does not match the VIPCIRCLE total.");
  }
  const url = new URL(draft.invoiceUrl);
  if (url.origin !== adminOrigin || url.username || url.password) throw new Error("Unexpected Shopify checkout URL.");
  return url.href;
}

export async function prepareShopifyTestCheckout(rpc, booking, lineItems, attributes, total) {
  await Promise.all([ensurePaidWebhook(), ensureLifecycleWebhooks()]);
  const checkoutId = await bookingRpc(rpc, booking);
  if (typeof checkoutId !== "string") throw new Error("VIPCIRCLE checkout could not be saved.");
  return createShopifyTestCheckout(lineItems, [...attributes, { key: checkoutAttribute, value: checkoutId }], total);
}
