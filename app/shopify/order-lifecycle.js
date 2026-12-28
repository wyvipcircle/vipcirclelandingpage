export const completedVisitTag = "vipcircle-visit-complete";
export const lifecycleTopics = {
  "orders/cancelled": "ORDERS_CANCELLED",
  "orders/updated": "ORDERS_UPDATED",
  "refunds/create": "REFUNDS_CREATE",
  "order_transactions/create": "ORDER_TRANSACTIONS_CREATE",
};

const orderGid = /^gid:\/\/shopify\/Order\/[1-9][0-9]*$/;

export function lifecycleOrderId(topic, payload) {
  if (!Object.hasOwn(lifecycleTopics, topic) || !payload) return null;
  if (topic.startsWith("orders/")) return orderGid.test(payload.admin_graphql_api_id) ? payload.admin_graphql_api_id : null;
  const raw = payload.order_id;
  if (typeof raw === "number" && !Number.isSafeInteger(raw)) return null;
  const id = `gid://shopify/Order/${raw}`;
  return orderGid.test(id) ? id : null;
}

export function sandboxLifecycle(order, testOrderTag, checkoutAttribute) {
  if (!order?.test || !order.tags?.includes(testOrderTag) ||
      !order.customAttributes?.some(({key, value}) => key === checkoutAttribute && value)) return null;
  if (!Number.isFinite(Date.parse(order.updatedAt)) || !Array.isArray(order.transactions)) {
    throw new Error("Shopify returned an incomplete order snapshot.");
  }
  if (order.transactions.length >= 250) throw new Error("Shopify order needs manual transaction reconciliation.");
  let refunded = 0;
  let paid = false;
  const seen = new Set();
  for (const transaction of order.transactions) {
    if (transaction.status !== "SUCCESS" || seen.has(transaction.id)) continue;
    seen.add(transaction.id);
    if (["SALE", "CAPTURE"].includes(transaction.kind)) paid = true;
    if (transaction.kind !== "REFUND") continue;
    const money = transaction.amountSet?.presentmentMoney;
    const amount = Number(money?.amount);
    if (money?.currencyCode !== "IDR" || !Number.isSafeInteger(amount) || amount <= 0) {
      throw new Error("Shopify returned an invalid IDR refund.");
    }
    refunded += amount;
  }
  if (!Number.isSafeInteger(refunded)) throw new Error("Shopify returned an invalid refund total.");
  const cancelled = Boolean(order.cancelledAt);
  const visitComplete = order.tags.includes(completedVisitTag);
  if (!paid || (!refunded && !cancelled && !visitComplete)) return null;
  return {order_id: order.id, observed_at: order.updatedAt, refunded_idr: refunded,
    cancelled, visit_complete: visitComplete};
}
