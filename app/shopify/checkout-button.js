"use client";

import { useRef, useState } from "react";
import { StayIcon } from "../stay-icon";

export function ShopifyCheckoutButton({ endpoint, payload, available = true, note, onPending, label = "Continue to Shopify checkout" }) {
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");
  const openingRef = useRef(false);

  async function open() {
    if (openingRef.current) return;
    const details = payload();
    if (!details) return;
    openingRef.current = true;
    setOpening(true);
    onPending?.(true);
    setError("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(details),
      });
      const { checkoutUrl, error } = await response.json();
      if (response.ok && checkoutUrl) {
        window.location.assign(checkoutUrl);
        return;
      }
      setError(error || "Couldn't open Shopify checkout. Try again.");
    } catch {
      setError("Couldn't open Shopify checkout. Try again.");
    }
    openingRef.current = false;
    setOpening(false);
    onPending?.(false);
  }

  return <>
    <button type="button" className="button button-primary review-send" disabled={!available || opening} onClick={open}>
      {opening ? "Opening checkout…" : label} <StayIcon name="arrow" />
    </button>
    <p className="review-payment-note">{note}</p>
    {error && <p className="review-payment-note" role="alert">{error}</p>}
  </>;
}
