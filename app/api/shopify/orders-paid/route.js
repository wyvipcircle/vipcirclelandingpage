import { after } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { bookingRpc } from "../../../vip-stay/booking-rpc";
import { checkoutAttribute, readSandboxLifecycle, shopifyTestShop, testOrderTag } from "../../../shopify/test-checkout";

import { lifecycleOrderId } from "../../../shopify/order-lifecycle";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function sendBookingUpdate(reference, functionName, label) {
  const url = process.env.VIP_BOOKINGS_SUPABASE_URL;
  const key = process.env.VIP_BOOKINGS_SUPABASE_SECRET_KEY;
  if (!url || !key) return;
  try {
    const response = await fetch(new URL(`/functions/v1/${functionName}`, url), {
      method: "POST", headers: { "Content-Type": "application/json", apikey: key },
      body: JSON.stringify({ bookingReference: reference }), cache: "no-store", signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) console.error(`VIPCIRCLE ${label} unavailable:`, response.status);
  } catch {
    console.error(`VIPCIRCLE ${label} could not be reached.`);
  }
}

export async function POST(request) {
  const secret = process.env.SHOPIFY_CLIENT_SECRET;
  if (!secret) return new Response(null, { status: 503 });

  const raw = Buffer.from(await request.arrayBuffer());
  const received = Buffer.from(request.headers.get("x-shopify-hmac-sha256") ?? "", "base64");
  const expected = createHmac("sha256", secret).update(raw).digest();
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return new Response(null, { status: 401 });
  }
  if (request.headers.get("x-shopify-shop-domain") !== shopifyTestShop) return new Response(null, { status: 204 });
  const topic = request.headers.get("x-shopify-topic");

  let order;
  try {
    order = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }

  if (topic !== "orders/paid") {
    const id = lifecycleOrderId(topic, order);
    if (!id || (topic.startsWith("orders/") && (order.test !== true ||
        !order.tags?.split(",").map(tag => tag.trim()).includes(testOrderTag)))) {
      return new Response(null, { status: 204 });
    }
    try {
      const state = await readSandboxLifecycle(id);
      if (state) {
        const reference = await bookingRpc("vip_sync_shopify_test_order", state, 3000);
        if (!reference) return new Response(null, { status: 503 });
      }
      return new Response(null, { status: 204 });
    } catch (error) {
      console.error("VIPCIRCLE Shopify lifecycle update:", error.message);
      return new Response(null, { status: 503 });
    }
  }

  const tags = typeof order?.tags === "string" ? order.tags.split(",").map((tag) => tag.trim()) : [];
  if (order?.test !== true || order.financial_status !== "paid" || order.cancelled_at || !tags.includes(testOrderTag)) {
    return new Response(null, { status: 204 });
  }
  const attributes = Array.isArray(order.note_attributes) ? order.note_attributes : [];
  const checkoutId = attributes.find((attribute) => attribute?.name === checkoutAttribute)?.value;
  if (!checkoutId) return new Response(null, { status: 204 });

  const orderId = order.admin_graphql_api_id;
  const amount = Number(order.current_total_price);
  if (!uuid.test(checkoutId) || !/^gid:\/\/shopify\/Order\/[0-9]+$/.test(orderId)
      || order.currency !== "IDR" || !Number.isSafeInteger(amount) || amount <= 0
      || !Number.isFinite(Date.parse(order.updated_at))) {
    return new Response(null, { status: 422 });
  }

  try {
    const reference = await bookingRpc("vip_record_shopify_test_payment", {
      checkout_id: checkoutId, order_id: orderId, amount_idr: amount, paid_at: order.updated_at,
    }, 3500);
    if (reference) after(() => Promise.all([
      sendBookingUpdate(reference, "vip-application-email", "booking notifications"),
      sendBookingUpdate(reference, "vip-cloudbeds-test-booking", "Cloudbeds test booking"),
    ]));
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("VIPCIRCLE Shopify test payment:", error.message);
    return new Response(null, { status: 503 });
  }
}
