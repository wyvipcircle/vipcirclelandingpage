"use client";

import { useRef, useState } from "react";
import { PaymentDialog } from "../../../vip-stay/[id]/review/payment-dialog";
import { CheckInChoice } from "../../../vip-stay/[id]/review/review-options";

export function CheckoutContact({ name, amount }) {
  const form = useRef(null);
  const [choice, setChoice] = useState("");

  return <form className="review-section" ref={form} onSubmit={(event) => event.preventDefault()}>
    <h2 id="review-guest-title">Guest details</h2>
    <CheckInChoice value={choice} onChange={setChoice} />
    <PaymentDialog property={name} amount={amount} available beforeOpen={() => form.current.reportValidity()} />
  </form>;
}
