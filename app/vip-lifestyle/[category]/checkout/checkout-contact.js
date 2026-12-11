"use client";

import { useRef } from "react";
import { PaymentDialog } from "../../../vip-stay/[id]/review/payment-dialog";
import { GuestDetails } from "../../../vip-stay/[id]/review/review-options";

export function CheckoutContact({ name, amount }) {
  const form = useRef(null);

  return <form className="review-section" ref={form} onSubmit={(event) => event.preventDefault()}>
    <h2 id="review-guest-title">Guest details</h2>
    <GuestDetails />
    <PaymentDialog property={name} amount={amount} available beforeOpen={() => form.current.reportValidity()} />
  </form>;
}
