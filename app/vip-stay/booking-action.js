"use server";

import { submitApplication } from "../application-actions";
import { readSection } from "../cms/store";
import { baliToday } from "../r/stay-data";

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export async function requestStay(id, form) {
  if (typeof id !== "string" || !(form instanceof FormData)) return { error: "Choose a valid property." };
  const { cards } = await readSection("vip-stay");
  const property = cards.find((card) => card.id === id);
  if (!property) return { error: "This property is no longer listed." };

  const checkIn = form.get("checkIn");
  const checkOut = form.get("checkOut");
  const guests = Number(form.get("guests"));
  if (!validDate(checkIn) || !validDate(checkOut) || checkIn < baliToday() || checkOut <= checkIn) {
    return { error: "Choose a valid check-in date and a later check-out date." };
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > (Number(property.guests) || 100)) {
    return { error: "Choose a valid guest count for this property." };
  }
  const application = new FormData();
  application.set("name", form.get("name") ?? "");
  application.set("email", form.get("email") ?? "");
  application.set("description", [
    "Direct VIP Stay booking request",
    `Property: ${property.name} (${property.id})`,
    `Check-in: ${checkIn}`,
    `Check-out: ${checkOut}`,
    `Guests: ${guests}`,
  ].join("\n"));

  const result = await submitApplication("stay", application);
  if (result.error?.startsWith("We couldn’t")) return { error: "We couldn’t send your booking request. Please try again." };
  return result;
}
