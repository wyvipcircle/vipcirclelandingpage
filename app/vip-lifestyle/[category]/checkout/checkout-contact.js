"use client";

import { PaymentDialog } from "../../../vip-stay/[id]/review/payment-dialog";
import { simulateLifestyleBooking } from "../../../vip-stay/website-booking";
import { GuestDetails } from "../../../vip-stay/[id]/review/review-options";

export function CheckoutContact() {
  return <form id="lifestyle-guest-details" className="review-section" onSubmit={(event) => event.preventDefault()}>
    <h2 id="review-guest-title">Guest details</h2>
    <GuestDetails />
  </form>;
}

export function CheckoutPayment({ name, amount, category, selection, displayDate, provider }) {
  return <PaymentDialog property={name} amount={amount} available
    beforeOpen={() => document.getElementById("lifestyle-guest-details").reportValidity()} stay={{
      details: { experienceDate: displayDate, provider }, selection,
      readGuest: () => {
        const fields = new FormData(document.getElementById("lifestyle-guest-details"));
        return Object.fromEntries(["firstName", "lastName", "email", "phone"].map((key) => [key, fields.get(key).trim()]));
      },
      save: (guest, method, token) => simulateLifestyleBooking(category, selection, guest, method, token),
    }} />;
}
