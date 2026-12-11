"use client";

import { useRef } from "react";
import { PaymentDialog } from "../../../vip-stay/[id]/review/payment-dialog";
import { simulateLifestyleBooking } from "../../../vip-stay/website-booking";
import { GuestDetails } from "../../../vip-stay/[id]/review/review-options";

export function CheckoutContact({ name, amount, category, selection, displayDate, provider }) {
  const form = useRef(null);

  return <form className="review-section" ref={form} onSubmit={(event) => event.preventDefault()}>
    <h2 id="review-guest-title">Guest details</h2>
    <GuestDetails />
    <PaymentDialog property={name} amount={amount} available beforeOpen={() => form.current.reportValidity()} stay={{
      details: { experienceDate: displayDate, provider }, selection,
      readGuest: () => {
        const fields = new FormData(form.current);
        return Object.fromEntries(["firstName", "lastName", "email", "phone"].map((key) => [key, fields.get(key).trim()]));
      },
      save: (guest, method, token) => simulateLifestyleBooking(category, selection, guest, method, token),
    }} />
  </form>;
}
